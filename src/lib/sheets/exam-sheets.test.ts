import { describe, expect, it } from "vitest";
import { ExamType } from "@/types";
import { parseSheetLinks } from "./discover-urls";
import { tabNameToDate } from "./fetch-exams";
import { parseExamRows } from "./parse-exams";

const DATE = "2027-01-30";
const parse = (...rows: unknown[][]) => parseExamRows(rows, "3001", DATE);

describe("tabNameToDate", () => {
  it.each([
    ["0810", "2026-10-08"],
    ["08/10", "2026-10-08"],
    ["3112", "2026-12-31"],
    ["3001", "2027-01-30"],
  ])("reads %s in the 2026-2027 year", (tab, date) => {
    expect(tabNameToDate(tab, 2026)).toBe(date);
  });

  it.each(["3002", "0013", "Sheet1", ""])("rejects %j", (tab) => {
    expect(tabNameToDate(tab, 2026)).toBeNull();
  });
});

describe("parseExamRows", () => {
  it("reads a normal row", () => {
    const [exam] = parse([
      "10:00-11:30", "ფიზიკა 2 (ფინალური გამოცდა)", "ლექტორი ა, ლექტორი ბ", "con24-01, elec24-01", "Agruni", "35",
    ]);
    expect(exam).toMatchObject({
      date: DATE,
      startTime: "10:00",
      endTime: "11:30",
      subjectClean: "ფიზიკა 2",
      examType: ExamType.Final,
      lecturers: ["ლექტორი ა", "ლექტორი ბ"],
      groups: ["con24-01", "elec24-01"],
      university: "agruni",
      studentCount: 35,
    });
  });

  it("drops subgroup notes in brackets", () => {
    const [exam] = parse(["10:00-11:00", "ფიზიკა", "", "con24-01 (ჯგ 01, ჯგ 02), elec24-01", "Agruni", ""]);
    expect(exam.groups).toEqual(["con24-01", "elec24-01"]);
  });

  it("marks a retake that is written only in the groups column", () => {
    const [exam] = parse(["10:00-11:00", "ფიზიკა", "", "შუალედური 1-ის აღდგენა", "Agruni", ""]);
    expect(exam.examType).toBe(ExamType.Retake);
    expect(exam.groups).toEqual([]);
  });

  it("gives a one-hour length to a single time", () => {
    const [exam] = parse(["9:00", "ფიზიკა", "", "25-01", "", ""]);
    expect(exam).toMatchObject({ startTime: "9:00", endTime: "10:00" });
  });

  it("skips headers, empty subjects, short rows and other schools", () => {
    expect(
      parse(
        ["დრო", "საგანი", "ლექტორი", "ჯგუფი", "", ""],
        ["10:00-11:00", "", "", "con24-01", "Agruni", ""],
        ["10:00-11:00", "ფიზიკა"],
        ["10:00-11:00", "ფიზიკა", "", "con24-01", "Culinary", ""]
      )
    ).toEqual([]);
  });

  it("gives two exams at the same time different IDs", () => {
    const exams = parse(
      ["10:00-11:00", "ფიზიკა", "", "con24-01", "Agruni", ""],
      ["10:00-11:00", "ფიზიკა", "", "con24-02", "Agruni", ""]
    );
    expect(exams[0].id).not.toBe(exams[1].id);
  });
});

describe("parseSheetLinks", () => {
  const link = (id: string, label: string) =>
    `<a target="_blank" href="https://docs.google.com/spreadsheets/d/${id}/edit"><span>${label}</span></a>`;

  it("sorts links into exam and lecture sheets by label", () => {
    const html =
      link("mid", "2026-2027 შემოდგომის სემესტრის შუალედური გამოცდები") +
      link("final", "2026-2027 შემოდგომის სემესტრის ფინალური გამოცდები") +
      link("lectures", "ლექციების განრიგი");
    expect(parseSheetLinks(html)).toEqual({
      examSheets: [
        { id: "mid", startYear: 2026 },
        { id: "final", startYear: 2026 },
      ],
      lectureSheetId: "lectures",
    });
  });

  it("skips an exam sheet without a year", () => {
    expect(parseSheetLinks(link("x", "გამოცდები"))).toEqual({});
  });
});
