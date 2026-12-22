import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildGroupCode,
  decodeGroupCode,
  doesGroupMatchExam,
  getStudentYear,
} from "./group-decoder";

describe("decodeGroupCode", () => {
  it.each([
    ["con24-01", "con", 2024, 1],
    ["CHEM23-12", "chem", 2023, 12],
    ["25-10", "first-year", 2025, 10],
    ["MAGR25", "masters", 2025, 1],
    [" elec22-02 ", "elec", 2022, 2],
  ])("decodes %s", (code, faculty, entryYear, groupNumber) => {
    const decoded = decodeGroupCode(code);
    expect(decoded?.faculty.id).toBe(faculty);
    expect(decoded?.entryYear).toBe(entryYear);
    expect(decoded?.groupNumber).toBe(groupNumber);
  });

  it.each(["", "xyz24-01", "con24", "24-04-01", "ჯგუფი 1"])("rejects %j", (code) => {
    expect(decodeGroupCode(code)).toBeNull();
  });
});

describe("buildGroupCode", () => {
  it.each([
    ["con", 2024, 1, "con24-01"],
    ["", 2025, 10, "25-10"],
    ["MAGR", 2025, 1, "MAGR25"],
  ])("builds %s %i %i", (prefix, year, group, expected) => {
    expect(buildGroupCode(prefix, year, group)).toBe(expected);
  });
});

describe("getStudentYear", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("moves to the next year on September 15", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 8, 14, 12));
    expect(getStudentYear(2024)).toBe(2);
    vi.setSystemTime(new Date(2026, 8, 15, 12));
    expect(getStudentYear(2024)).toBe(3);
  });
});

describe("doesGroupMatchExam", () => {
  it("ignores case and spaces", () => {
    expect(doesGroupMatchExam("CE22-01", ["ce 22-01"])).toBe(true);
  });

  it("matches one of several groups", () => {
    expect(doesGroupMatchExam("con24-02", ["con24-01, con24-02"])).toBe(true);
  });

  it("matches an exam for the whole year", () => {
    expect(doesGroupMatchExam("chem24-01", ["chem24"])).toBe(true);
  });

  it("does not match other groups, years or faculties", () => {
    expect(doesGroupMatchExam("con24-01", ["con24-02", "con23-01", "elec24-01"])).toBe(false);
  });

  it("keeps first-year groups apart from faculty groups", () => {
    expect(doesGroupMatchExam("25-01", ["con25-01"])).toBe(false);
  });

  it("does not match when there is no usable group", () => {
    expect(doesGroupMatchExam("", ["con24-01"])).toBe(false);
    expect(doesGroupMatchExam("con24-01", [])).toBe(false);
    expect(doesGroupMatchExam("con24-01", ["აღდგენა"])).toBe(false);
  });
});
