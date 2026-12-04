import type { Chapter, Grade, LessonItem, Semester } from '../types/vietnamese';
import { GRADE1_CHAPTERS } from './grade1';
import { GRADE2_CHAPTERS } from './grade2';
import { GRADE3_CHAPTERS } from './grade3';
import { GRADE4_CHAPTERS } from './grade4';
import { GRADE5_CHAPTERS } from './grade5';

export interface GradeMeta {
  grade: Grade;
  label: string;
  tagline: string;
  textbookBadge: string;
  color: string;
  softBg: string;
}

export const GRADE_METAS: GradeMeta[] = [
  {
    grade: 1,
    label: 'Lớp 1',
    tagline: 'Học vần (83 bài Tập 1) & 8 Chủ điểm Tập đọc (Tập 2)',
    textbookBadge: 'SGK Tiếng Việt 1 — Kết nối tri thức (Thống nhất 2026–2027)',
    color: '#D95D39',
    softBg: '#FFF1EB',
  },
  {
    grade: 2,
    label: 'Lớp 2',
    tagline: '9 Chủ điểm Tập đọc, Chữ viết hoa A–Y, Chính tả & Viết đoạn văn',
    textbookBadge: 'SGK Tiếng Việt 2 — Kết nối tri thức (Thống nhất 2026–2027)',
    color: '#2B8A6E',
    softBg: '#EBF8F3',
  },
  {
    grade: 3,
    label: 'Lớp 3',
    tagline: '8 Chủ điểm Đọc hiểu, So sánh, 4 kiểu câu, Dấu câu & Viết đoạn văn',
    textbookBadge: 'SGK Tiếng Việt 3 — Kết nối tri thức (Thống nhất 2026–2027)',
    color: '#2D7DD2',
    softBg: '#EDF5FE',
  },
  {
    grade: 4,
    label: 'Lớp 4',
    tagline: '8 Chủ điểm, Danh–Động–Tính từ, CN–VN–Trạng ngữ, Nhân hoá & Văn miêu tả',
    textbookBadge: 'SGK Tiếng Việt 4 — Kết nối tri thức (Thống nhất 2026–2027)',
    color: '#8E5A99',
    softBg: '#F6EFF8',
  },
  {
    grade: 5,
    label: 'Lớp 5',
    tagline: '8 Chủ điểm, Đại từ, Kết từ, Câu ghép, Liên kết câu & Tả cảnh, Tả người',
    textbookBadge: 'SGK Tiếng Việt 5 — Kết nối tri thức (Thống nhất 2026–2027)',
    color: '#B5651D',
    softBg: '#FDF4E7',
  },
];

export const ALL_CHAPTERS: Chapter[] = [
  ...GRADE1_CHAPTERS,
  ...GRADE2_CHAPTERS,
  ...GRADE3_CHAPTERS,
  ...GRADE4_CHAPTERS,
  ...GRADE5_CHAPTERS,
];

export const ALL_LESSONS: LessonItem[] = ALL_CHAPTERS.flatMap((c) => c.lessons);

const LESSON_MAP = new Map<string, LessonItem>(ALL_LESSONS.map((l) => [l.id, l]));
const CHAPTER_MAP = new Map<string, Chapter>(ALL_CHAPTERS.map((c) => [c.id, c]));

export function getGradeMeta(grade: Grade): GradeMeta {
  return GRADE_METAS.find((m) => m.grade === grade) ?? GRADE_METAS[0];
}

export function getChaptersByGrade(grade: Grade, semester?: Semester): Chapter[] {
  return ALL_CHAPTERS.filter((c) => c.grade === grade && (semester ? c.semester === semester : true));
}

export function getLessonsByGrade(grade: Grade): LessonItem[] {
  return ALL_LESSONS.filter((l) => l.grade === grade);
}

export function getLessonById(id: string): LessonItem | undefined {
  return LESSON_MAP.get(id);
}

export function getChapterById(id: string): Chapter | undefined {
  return CHAPTER_MAP.get(id);
}

export function getAdjacentLessons(lessonId: string): { prev?: LessonItem; next?: LessonItem } {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
  if (idx < 0) return {};
  const curr = ALL_LESSONS[idx];
  const prev = idx > 0 && ALL_LESSONS[idx - 1].grade === curr.grade ? ALL_LESSONS[idx - 1] : undefined;
  const next = idx + 1 < ALL_LESSONS.length && ALL_LESSONS[idx + 1].grade === curr.grade ? ALL_LESSONS[idx + 1] : undefined;
  return { prev, next };
}
