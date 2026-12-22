import { NextResponse } from 'next/server';
import { getCached, setCached } from '@/lib/sheets/cache';
import { readFileCache, writeFileCache } from '@/lib/sheets/persistent-cache';
import { fetchAllExams } from '@/lib/sheets/fetch-exams';
import { doesGroupMatchExam } from '@/lib/group-decoder';
import type { Exam } from '@/types';

export const maxDuration = 60;

const CACHE_KEY = 'all-exams';
const FILE_CACHE = 'exams-v2.json';

async function loadExams(): Promise<Exam[]> {
  const cached = getCached<Exam[]>(CACHE_KEY) ?? readFileCache<Exam[]>(FILE_CACHE);
  if (cached) return cached;

  const exams = await fetchAllExams();
  console.log(`[exams] Loaded ${exams.length} exams`);
  setCached(CACHE_KEY, exams);
  writeFileCache(FILE_CACHE, exams);
  return exams;
}

/**
 * GET /api/sheets/exams?group=chem24-01&university=agruni
 *
 * Returns all exams, optionally filtered by group code and/or university.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const group = searchParams.get('group');
  const university = searchParams.get('university');

  try {
    const exams = (await loadExams()).filter(
      (exam) =>
        (!university || exam.university === university) &&
        (!group || doesGroupMatchExam(group, exam.groups))
    );

    return NextResponse.json(
      { exams, total: exams.length },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error) {
    console.error('[exams] Error:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Exam data unavailable' }, { status: 502 });
  }
}
