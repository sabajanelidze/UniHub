export interface ExamSheet {
  id: string;
  /** Calendar year in which the academic year starts (2026 for "2026-2027"). */
  startYear: number;
}

export interface DiscoveredSheets {
  examSheets: ExamSheet[];
  lectureSheetId: string;
}

const AGRUNI_CALENDAR_URL =
  'https://agruni.edu.ge/ge/students/bachelor/?bachelor=academical-calendar';

/**
 * Last sheets seen on agruni.edu.ge (checked 2026-12-22). Used only when the
 * page can't be read or no longer has a link we recognise.
 */
const KNOWN_SHEETS: DiscoveredSheets = {
  examSheets: [
    { id: '1ZzpoKOnqdyMKoVm7DgR4wbY_xac-QLoN_n9JUxTtkCM', startYear: 2026 }, // midterms
    { id: '1SNBr6LXHFH19Pja42gXDIJdhvOpgKrSdjQtoJ0rPrNk', startYear: 2026 }, // finals
  ],
  lectureSheetId: '1FeSEw515rzjBK1PznXPIyu-3c1_EK0Yl',
};

const SHEET_LINK_PATTERN =
  /<a\b[^>]*docs\.google\.com\/spreadsheets\/d\/([\w-]+)[^>]*>([\s\S]*?)<\/a>/g;

function linkText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Picks the exam and lecture sheets by the Georgian label of each link, e.g.
 * "2026-2027 შემოდგომის სემესტრის ფინალური გამოცდები".
 */
export function parseSheetLinks(html: string): Partial<DiscoveredSheets> {
  const exams = new Map<string, ExamSheet>();
  let lectureSheetId: string | undefined;

  for (const [, id, inner] of Array.from(html.matchAll(SHEET_LINK_PATTERN))) {
    const label = linkText(inner);
    if (label.includes('გამოცდ')) {
      const year = label.match(/(20\d{2})\s*[-–]\s*(?:20)?\d{2}/);
      // Tab names have no year, so without one the dates would be a guess.
      if (year) exams.set(id, { id, startYear: Number(year[1]) });
    } else if (label.includes('განრიგი')) {
      lectureSheetId ??= id;
    }
  }

  return {
    ...(exams.size > 0 ? { examSheets: Array.from(exams.values()) } : {}),
    ...(lectureSheetId ? { lectureSheetId } : {}),
  };
}

/** Finds the current sheets on agruni.edu.ge. */
export async function discoverSheetUrls(): Promise<DiscoveredSheets> {
  try {
    const response = await fetch(AGRUNI_CALENDAR_URL, {
      signal: AbortSignal.timeout(10_000),
      headers: { 'User-Agent': 'Mozilla/5.0' },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const found = parseSheetLinks(await response.text());
    if (!found.examSheets || !found.lectureSheetId) {
      console.warn('[discover] Some sheet links not found, using known ones');
    }
    return { ...KNOWN_SHEETS, ...found };
  } catch (error) {
    console.warn(
      '[discover] Could not read agruni.edu.ge, using known sheets:',
      error instanceof Error ? error.message : error
    );
    return KNOWN_SHEETS;
  }
}
