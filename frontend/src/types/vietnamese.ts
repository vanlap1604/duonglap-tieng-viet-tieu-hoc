export type Grade = 1 | 2 | 3 | 4 | 5;
export type Semester = 1 | 2;

export type SkillTag =
  | 'hoc-van'
  | 'tap-doc'
  | 'chinh-ta'
  | 'luyen-tu-cau'
  | 'tap-viet'
  | 'tap-lam-van'
  | 'noi-nghe'
  | 'on-tap';

export type QuestionCategory =
  | 'hoc-van'
  | 'chinh-ta'
  | 'doc-hieu'
  | 'luyen-tu-cau'
  | 'sap-xep-cau'
  | 'tu-vung';

export type QuestionKind = 'mcq' | 'fill' | 'order';

export interface LessonItem {
  id: string;
  grade: Grade;
  semester: Semester;
  chapterId: string;
  week?: number;
  lessonNumber: string;
  title: string;
  page?: number;
  readingTitle?: string;
  phonics?: string[];
  sampleWords?: string[];
  spellingFocus?: string;
  grammarFocus?: string;
  writingFocus?: string;
  speakingFocus?: string;
  writingChar?: string;
  excerpt?: string;
  skills: SkillTag[];
}

export interface Chapter {
  id: string;
  grade: Grade;
  semester: Semester;
  index: number;
  title: string;
  subtitle: string;
  accent: string;
  lessons: LessonItem[];
}

export interface ExerciseQuestion {
  id: string;
  lessonId: string;
  grade: Grade;
  category: QuestionCategory;
  kind: QuestionKind;
  prompt: string;
  passage?: string;
  audioText?: string;
  choices?: string[];
  wordChips?: string[];
  answer: string;
  acceptedAnswers?: string[];
  hint: string;
  explanation: string;
}

export interface LessonProgress {
  lessonId: string;
  readCompleted: boolean;
  attempts: number;
  correct: number;
  bestScore: number;
  stars: number; // 0..3
  lastStudiedAt?: string;
}

export interface MistakeRecord {
  id: string;
  lessonId: string;
  lessonTitle: string;
  grade: Grade;
  category: QuestionCategory;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  createdAt: string;
}

export interface SessionRecord {
  id: string;
  mode: 'lesson' | 'exam' | 'review' | 'dictation';
  grade: Grade;
  title: string;
  lessonId?: string;
  total: number;
  correct: number;
  starsEarned: number;
  durationSec: number;
  createdAt: string;
}

export interface EssayEntry {
  id: string;
  lessonId?: string;
  lessonTitle: string;
  grade: Grade;
  title: string;
  content: string;
  wordCount: number;
  updatedAt: string;
}

export type AvatarId = 'owl' | 'lotus' | 'crane' | 'tiger' | 'rabbit' | 'dragon';

export interface StudentProfile {
  id: string;
  name: string;
  grade: Grade;
  avatar: AvatarId;
  stars: number;
  xp: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  dailyStudyMinutes: Record<string, number>; // YYYY-MM-DD -> minutes
  lessonProgress: Record<string, LessonProgress>;
  mistakes: MistakeRecord[];
  sessions: SessionRecord[];
  essays: EssayEntry[];
  unlockedBadges: string[];
  dictationsCompleted: number;
  handwritingCompleted: number;
}

export interface AppState {
  version: number;
  activeProfileId: string;
  soundEnabled: boolean;
  parentGateEnabled: boolean;
  speechRate: 'slow' | 'normal';
  profiles: StudentProfile[];
  customReadings?: Record<string, string>;
}

export type ActiveTab =
  | 'home'
  | 'lectures'
  | 'lesson'
  | 'practice'
  | 'writing'
  | 'worksheet'
  | 'rewards'
  | 'parent';
