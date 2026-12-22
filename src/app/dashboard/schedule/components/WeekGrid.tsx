'use client';

import { useMemo } from 'react';
import { Lecture, WeekSchedule } from '@/types';
import { subjectsMatch } from '@/lib/subject-matcher';
import { LectureCard } from './LectureCard';
import { findActiveLectureId } from '@/lib/schedule-utils';
import { cn } from '@/lib/utils';

interface WeekGridProps {
  weekSchedule: WeekSchedule;
  todayIndex?: number; // 0-4 for Monday-Friday, -1 if not in weekday
  highlightedSubject?: string | null;
  conflictIds?: Set<string>;
  currentMinutes?: number; // 0-1439
  onLectureClick?: (lecture: Lecture) => void;
}

export function WeekGrid({
  weekSchedule,
  todayIndex = -1,
  highlightedSubject,
  conflictIds = new Set(),
  currentMinutes = -1,
  onLectureClick,
}: WeekGridProps) {
  const activeLectureId = useMemo(
    () => findActiveLectureId(weekSchedule, todayIndex, currentMinutes),
    [weekSchedule, todayIndex, currentMinutes]
  );

  // Phones: one day under another, without empty days. Desktop: five columns.
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-2">
      {weekSchedule.map((day) => {
        const isToday = todayIndex === day.dayOfWeek - 1;

        return (
          <section
            key={day.dayOfWeek}
            className={cn('min-w-0', day.lectures.length === 0 && 'hidden lg:block')}
          >
            <div className="mb-2 lg:mb-4 lg:text-center">
              <h2 className={cn('text-sm font-semibold text-foreground', isToday && 'text-primary lg:text-foreground')}>
                {day.dayNameKa}
              </h2>
              <p className={cn('mt-1 hidden text-xs text-muted-foreground lg:block', isToday && 'text-primary font-medium')}>
                {day.dayOfWeek}
              </p>
            </div>

            {day.lectures.length > 0 ? (
              <div className="space-y-2">
                {day.lectures.map((lecture) => (
                  <LectureCard
                    key={lecture.id}
                    lecture={lecture}
                    isHighlighted={highlightedSubject ? subjectsMatch(lecture.subject, highlightedSubject) : false}
                    isConflict={conflictIds.has(lecture.id)}
                    isActive={lecture.id === activeLectureId}
                    onClick={() => onLectureClick?.(lecture)}
                  />
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-muted-foreground">—</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
