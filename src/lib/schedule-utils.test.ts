import { describe, expect, it } from "vitest";
import type { Lecture } from "@/types";
import {
  buildWeekSchedule,
  detectConflicts,
  extractGroupCodes,
  findActiveLectureId,
  timeToMinutes,
} from "./schedule-utils";

function lecture(id: string, dayOfWeek: number, startTime: string, endTime: string, group = "con24-01"): Lecture {
  return { id, dayOfWeek, startTime, endTime, group, subject: id, lecturer: "", room: "", type: "lecture" };
}

describe("timeToMinutes", () => {
  it.each([["00:00", 0], ["09:30", 570], ["9:05", 545], ["", 0]])("%j is %i", (time, minutes) => {
    expect(timeToMinutes(time)).toBe(minutes);
  });
});

describe("buildWeekSchedule", () => {
  it("returns Monday to Friday, sorted by start time", () => {
    const week = buildWeekSchedule([
      lecture("late", 1, "14:00", "15:00"),
      lecture("early", 1, "09:00", "10:00"),
      lecture("friday", 5, "10:00", "11:00"),
    ]);
    expect(week.map((day) => day.dayOfWeek)).toEqual([1, 2, 3, 4, 5]);
    expect(week[0].lectures.map((l) => l.id)).toEqual(["early", "late"]);
    expect(week[4].lectures.map((l) => l.id)).toEqual(["friday"]);
  });
});

describe("findActiveLectureId", () => {
  const week = buildWeekSchedule([
    lecture("monday", 1, "10:00", "11:00"),
    lecture("tuesday", 2, "10:00", "11:00"),
  ]);

  it("marks today's lecture, not one at the same time on another day", () => {
    expect(findActiveLectureId(week, 1, 10 * 60)).toBe("tuesday");
  });

  it.each([
    ["the end minute", 1, 11 * 60],
    ["a day without lectures", 2, 10 * 60],
    ["the weekend", -1, 10 * 60],
  ])("marks nothing at %s", (_name, today, minutes) => {
    expect(findActiveLectureId(week, today, minutes)).toBeNull();
  });
});

describe("detectConflicts", () => {
  it("finds lectures that overlap on the same day", () => {
    const conflicts = detectConflicts([
      lecture("a", 1, "10:00", "11:30"),
      lecture("b", 1, "11:00", "12:00"),
      lecture("other day", 2, "11:00", "12:00"),
    ]);
    expect(Array.from(conflicts).sort()).toEqual(["a", "b"]);
  });

  it("allows one lecture to start when another ends", () => {
    const conflicts = detectConflicts([
      lecture("a", 1, "10:00", "11:00"),
      lecture("b", 1, "11:00", "12:00"),
    ]);
    expect(conflicts.size).toBe(0);
  });
});

describe("extractGroupCodes", () => {
  it("returns each group once, sorted", () => {
    const lectures = [
      lecture("a", 1, "10:00", "11:00", "elec24-01"),
      lecture("b", 1, "10:00", "11:00", "con24-01"),
      lecture("c", 1, "10:00", "11:00", "con24-01"),
      lecture("d", 1, "10:00", "11:00", ""),
    ];
    expect(extractGroupCodes(lectures)).toEqual(["con24-01", "elec24-01"]);
  });
});
