import { GRADE1_T1_READINGS } from './grade1T1Readings';
import { GRADE1_T2_READINGS } from './grade1T2Readings';
import { GRADE2_READINGS } from './grade2Readings';
import { GRADE3_READINGS } from './grade3Readings';
import { GRADE4_READINGS } from './grade4Readings';
import { GRADE5_READINGS } from './grade5Readings';
import type { LessonReadingEntry } from './types';

export const ALL_READINGS: Record<string, LessonReadingEntry> = {
  ...GRADE1_T1_READINGS,
  ...GRADE1_T2_READINGS,
  ...GRADE2_READINGS,
  ...GRADE3_READINGS,
  ...GRADE4_READINGS,
  ...GRADE5_READINGS,
};

export function getReadingForLesson(lessonId: string): LessonReadingEntry | undefined {
  return ALL_READINGS[lessonId];
}

export type { LessonReadingEntry, ReadingGenre } from './types';
