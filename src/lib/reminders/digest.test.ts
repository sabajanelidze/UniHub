import { describe, expect, it } from "vitest";
import { ExamType, type Exam } from "@/types";
import { buildDigest, tbilisiClock } from "./digest";

const MORNING = new Date("2026-12-28T04:20:00Z"); // 08:20 in Tbilisi

function exam(date: string, startTime = "10:00", subjectClean = "ფიზიკა 2", groups = ["con24-01"]): Exam {
  return {
    id: `${date}-${startTime}-${subjectClean}`,
    date,
    startTime,
    endTime: "12:00",
    subject: subjectClean,
    subjectClean,
    examType: ExamType.Final,
    examTypeLabel: "",
    lecturers: [],
    groups,
    university: "agruni",
    studentCount: 0,
    tabName: "",
  };
}

const bodyOf = (exams: Exam[], now = MORNING) => buildDigest(exams, "con24-01", now)?.body ?? null;

describe("tbilisiClock", () => {
  it("is 4 hours ahead of UTC", () => {
    expect(tbilisiClock(MORNING)).toEqual({ date: "2026-12-28", minutes: 8 * 60 + 20 });
  });

  it("is already the next day after 20:00 UTC", () => {
    expect(tbilisiClock(new Date("2026-12-31T20:05:00Z"))).toEqual({ date: "2027-01-01", minutes: 5 });
  });
});

describe("buildDigest", () => {
  it.each([
    ["2026-12-28", "დღეს, 10:00 — ფიზიკა 2"],
    ["2026-12-29", "ხვალ, 10:00 — ფიზიკა 2"],
    ["2026-12-31", "3 დღეში, 10:00 — ფიზიკა 2"],
    ["2027-01-04", "7 დღეში, 10:00 — ფიზიკა 2"],
  ])("reminds about an exam on %s", (date, body) => {
    expect(bodyOf([exam(date)])).toBe(body);
  });

  it.each(["2026-12-27", "2026-12-30", "2027-01-01", "2027-01-05", "2027-12-29"])(
    "says nothing about an exam on %s",
    (date) => {
      expect(bodyOf([exam(date)])).toBeNull();
    }
  );

  it("counts Tbilisi days, not UTC days", () => {
    const lateEvening = new Date("2026-12-28T21:00:00Z"); // 01:00 on the 29th in Tbilisi
    expect(bodyOf([exam("2026-12-30")], lateEvening)).toBe("ხვალ, 10:00 — ფიზიკა 2");
  });

  it("skips an exam that already started today", () => {
    expect(bodyOf([exam("2026-12-28", "8:00")])).toBeNull();
    expect(bodyOf([exam("2026-12-28", "9:00")])).toBe("დღეს, 9:00 — ფიზიკა 2");
  });

  it("skips other groups, other universities and exams without a group", () => {
    expect(
      bodyOf([
        exam("2026-12-29", "10:00", "ქიმია", ["chem24-01"]),
        exam("2026-12-29", "10:00", "აღდგენა", []),
        { ...exam("2026-12-29"), university: "freeuni" },
      ])
    ).toBeNull();
  });

  it("puts all exams in one message, nearest first", () => {
    const digest = buildDigest(
      [exam("2026-12-31"), exam("2026-12-29", "12:20", "ქიმია"), exam("2026-12-29", "9:00", "კალკულუსი")],
      "con24-01",
      MORNING
    );
    expect(digest).toEqual({
      title: "მალე 3 გამოცდა გაქვთ",
      body: "ხვალ, 9:00 — კალკულუსი\nხვალ, 12:20 — ქიმია\n3 დღეში, 10:00 — ფიზიკა 2",
    });
  });

  it("marks retakes and additional exams, which are not for the whole group", () => {
    const retake = { ...exam("2026-12-29"), examType: ExamType.Retake };
    const additional = { ...exam("2026-12-29", "12:00"), examType: ExamType.Additional };
    expect(bodyOf([retake, additional])).toBe(
      "ხვალ, 10:00 — ფიზიკა 2 (აღდგენა)\nხვალ, 12:00 — ფიზიკა 2 (დამატებითი)"
    );
  });

  it("lists the same exam once, even if the sheet has it twice", () => {
    expect(buildDigest([exam("2026-12-29"), exam("2026-12-29")], "con24-01", MORNING)).toEqual({
      title: "გამოცდის შეხსენება",
      body: "ხვალ, 10:00 — ფიზიკა 2",
    });
  });

  it("shortens a long list but keeps the full count", () => {
    const exams = ["10", "11", "12", "13", "14", "15"].map((hour) => exam("2026-12-29", `${hour}:00`));
    const digest = buildDigest(exams, "con24-01", MORNING);
    expect(digest?.title).toBe("მალე 6 გამოცდა გაქვთ");
    expect(digest?.body.split("\n")).toHaveLength(5);
    expect(digest?.body).toMatch(/და კიდევ 2$/);
  });
});
