import { describe, expect, it } from "vitest";
import { findBestLectureMatch, subjectInList, subjectsMatch } from "./subject-matcher";

describe("subjectsMatch", () => {
  it("treats Roman and Arabic numbers as the same", () => {
    expect(subjectsMatch("ფიზიკა II", "ფიზიკა 2")).toBe(true);
  });

  it("ignores extra spaces", () => {
    expect(subjectsMatch("ოპერაციების  მართვა", "ოპერაციების მართვა")).toBe(true);
  });

  it("ignores text in brackets", () => {
    expect(subjectsMatch("ზოგადი ქიმია", "ზოგადი ქიმია (თეორიული კურსი)")).toBe(true);
  });

  it("keeps different course numbers apart", () => {
    expect(subjectsMatch("ფიზიკა 1", "ფიზიკა 2")).toBe(false);
    expect(subjectsMatch("ფიზიკა I", "ფიზიკა II")).toBe(false);
  });

  it("never matches an empty name", () => {
    expect(subjectsMatch("", "")).toBe(false);
  });
});

describe("subjectInList", () => {
  it("finds a subject under a slightly different name", () => {
    expect(subjectInList("ფიზიკა II", ["კალკულუსი 1", "ფიზიკა 2"])).toBe(true);
    expect(subjectInList("ფიზიკა III", ["კალკულუსი 1", "ფიზიკა 2"])).toBe(false);
  });
});

describe("findBestLectureMatch", () => {
  const theory = "სატესტო საგანი (თეორიული კურსი)";
  const lab = "სატესტო საგანი (ლაბორატორიული კურსი)";

  it("prefers theory over lab", () => {
    expect(findBestLectureMatch("სატესტო საგანი", [lab, theory])).toBe(theory);
  });

  it("prefers the exact name", () => {
    expect(findBestLectureMatch(lab, [theory, lab])).toBe(lab);
  });

  it("returns null when nothing matches", () => {
    expect(findBestLectureMatch("სხვა საგანი", [lab, theory])).toBeNull();
  });
});
