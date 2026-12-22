import { describe, expect, it } from "vitest";
import { ExamType } from "@/types";
import { parseExamType } from "./exam-types";

describe("parseExamType", () => {
  it.each([
    ["ფიზიკა 2 (შუალედური)", ExamType.Midterm, "ფიზიკა 2"],
    ["ფიზიკა 2 (შუალედური 2)", ExamType.Midterm, "ფიზიკა 2"],
    ["ფიზიკა 2 (შუალედური გამოცდა 2)", ExamType.Midterm, "ფიზიკა 2"],
    ["ფიზიკა 2 (ფინალური გამოცდა)", ExamType.Final, "ფიზიკა 2"],
    ["ფიზიკა 2 (ქვიზი 3)", ExamType.Quiz, "ფიზიკა 2"],
    ["ფიზიკა 2 - შუალედური 1-ის აღდგენა", ExamType.Retake, "ფიზიკა 2"],
    ["ფიზიკა 2 - შუალედური გამოცდის აღდგენა", ExamType.Retake, "ფიზიკა 2"],
    ["ფიზიკა 2 - დამატებითი ფინალური", ExamType.Additional, "ფიზიკა 2"],
    ["ფიზიკა 2", ExamType.Unknown, "ფიზიკა 2"],
    ["", ExamType.Unknown, ""],
  ])("reads %j", (name, type, cleanName) => {
    const parsed = parseExamType(name);
    expect(parsed.type).toBe(type);
    expect(parsed.cleanName).toBe(cleanName);
  });
});
