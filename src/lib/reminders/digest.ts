import { doesGroupMatchExam } from "@/lib/group-decoder";
import { timeToMinutes } from "@/lib/schedule-utils";
import { ExamType, type Exam } from "@/types";

/** Days before an exam that get a reminder, with the word that starts the line. */
const REMINDER_DAYS = new Map([
  [0, "დღეს"],
  [1, "ხვალ"],
  [3, "3 დღეში"],
  [7, "7 დღეში"],
]);

/** Not for everyone in the group, so the line must say so. */
const SPECIAL_TYPES = new Map([
  [ExamType.Retake, " (აღდგენა)"],
  [ExamType.Additional, " (დამატებითი)"],
]);

const MAX_LINES = 4;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface Digest {
  title: string;
  body: string;
}

/** The date and the minutes since midnight in Tbilisi. */
export function tbilisiClock(now: Date): { date: string; minutes: number } {
  const [date, time] = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tbilisi",
    dateStyle: "short",
    timeStyle: "short",
  })
    .format(now)
    .split(" ");
  return { date, minutes: timeToMinutes(time) };
}

/** Builds one message with a group's exams that are due for a reminder, or null. */
export function buildDigest(exams: Exam[], groupCode: string, now: Date): Digest | null {
  const today = tbilisiClock(now);
  const lines = new Set<string>();

  const sorted = [...exams].sort(
    (a, b) =>
      a.date.localeCompare(b.date) || timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );

  for (const exam of sorted) {
    const daysLeft = (Date.parse(exam.date) - Date.parse(today.date)) / DAY_MS;
    const when = REMINDER_DAYS.get(daysLeft);
    if (!when || exam.university !== "agruni") continue;
    if (daysLeft === 0 && timeToMinutes(exam.startTime) <= today.minutes) continue;
    if (!doesGroupMatchExam(groupCode, exam.groups)) continue;
    const note = SPECIAL_TYPES.get(exam.examType) ?? "";
    lines.add(`${when}, ${exam.startTime} — ${exam.subjectClean}${note}`);
  }

  if (lines.size === 0) return null;

  const shown = Array.from(lines).slice(0, MAX_LINES);
  if (lines.size > MAX_LINES) shown.push(`და კიდევ ${lines.size - MAX_LINES}`);

  return {
    title: lines.size === 1 ? "გამოცდის შეხსენება" : `მალე ${lines.size} გამოცდა გაქვთ`,
    body: shown.join("\n"),
  };
}
