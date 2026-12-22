import * as XLSX from 'xlsx';
import type { Exam } from '@/types';
import { discoverSheetUrls, type ExamSheet } from '@/lib/sheets/discover-urls';
import { parseExamRows } from '@/lib/sheets/parse-exams';

/**
 * Turns a tab name into an ISO date. The export drops the slash, so "08/10"
 * arrives as "0810". Sep-Dec belong to startYear, Jan-Aug to the next year.
 */
export function tabNameToDate(tabName: string, startYear: number): string | null {
  const match = tabName.trim().match(/^(\d{2})\/?(\d{2})$/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = month >= 9 ? startYear : startYear + 1;

  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

/** The exam sheets are public, so this needs no Google login. */
async function fetchExamSheet({ id, startYear }: ExamSheet): Promise<Exam[]> {
  const response = await fetch(
    `https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`,
    { signal: AbortSignal.timeout(25_000), cache: 'no-store' }
  );
  if (!response.ok) {
    throw new Error(`Exam sheet ${id}: HTTP ${response.status}`);
  }

  const workbook = XLSX.read(Buffer.from(await response.arrayBuffer()), {
    type: 'buffer',
  });

  const exams: Exam[] = [];
  for (const tabName of workbook.SheetNames) {
    const date = tabNameToDate(tabName, startYear);
    if (!date) {
      console.warn(`[exams] Skipped tab "${tabName}": not a date`);
      continue;
    }
    const rows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[tabName], {
      header: 1,
      defval: '',
    });
    exams.push(...parseExamRows(rows, tabName, date));
  }
  return exams;
}

/**
 * Loads every exam from all current sheets. Fails if any sheet fails, so a
 * half-empty list is never cached and shown as complete.
 */
export async function fetchAllExams(): Promise<Exam[]> {
  const { examSheets } = await discoverSheetUrls();
  const lists = await Promise.all(examSheets.map(fetchExamSheet));

  // The midterm and final sheets repeat some of the same rows.
  const byId = new Map(lists.flat().map((exam) => [exam.id, exam]));
  if (byId.size === 0) throw new Error('No exams found in the exam sheets');

  return Array.from(byId.values()).sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)
  );
}
