import type { StudentProfile } from '../types/vietnamese';

export interface RankInfo {
  level: number;
  title: string;
  minXp: number;
  nextXp: number;
  progressPct: number;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  accent: string;
  check: (p: StudentProfile) => boolean;
}

const RANKS: Array<{ title: string; minXp: number }> = [
  { title: 'Mầm Non Chữ Việt', minXp: 0 },
  { title: 'Bé Yêu Đánh Vần', minXp: 80 },
  { title: 'Ngòi Bút Chăm Chỉ', minXp: 200 },
  { title: 'Học Trò Sáng Dạ', minXp: 360 },
  { title: 'Cây Bút Nhí', minXp: 560 },
  { title: 'Hoa Khôi Chính Tả', minXp: 820 },
  { title: 'Học Giả Tiểu Học', minXp: 1150 },
  { title: 'Bảng Nhãn Nhí', minXp: 1550 },
  { title: 'Thám Hoa Tiếng Việt', minXp: 2050 },
  { title: 'Trạng Nguyên Nhí', minXp: 2700 },
];

export function getRankInfo(xp: number): RankInfo {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) idx = i;
  }
  const curr = RANKS[idx];
  const next = RANKS[idx + 1];
  if (!next) {
    return { level: idx + 1, title: curr.title, minXp: curr.minXp, nextXp: curr.minXp, progressPct: 100 };
  }
  const pct = Math.min(100, Math.round(((xp - curr.minXp) / (next.minXp - curr.minXp)) * 100));
  return { level: idx + 1, title: curr.title, minXp: curr.minXp, nextXp: next.minXp, progressPct: pct };
}

export const BADGE_DEFS: BadgeDef[] = [
  {
    id: 'first-lesson',
    title: 'Trang Sách Đầu Tiên',
    description: 'Hoàn thành bài học hoặc luyện tập đầu tiên',
    accent: '#D95D39',
    check: (p) => Object.keys(p.lessonProgress).length >= 1 || p.sessions.length >= 1,
  },
  {
    id: 'five-lessons',
    title: 'Ong Chăm Đọc Sách',
    description: 'Học và luyện tập từ 5 bài SGK trở lên',
    accent: '#2B8A6E',
    check: (p) => Object.keys(p.lessonProgress).length >= 5,
  },
  {
    id: 'twenty-lessons',
    title: 'Thủ Thư Tí Hon',
    description: 'Chinh phục 20 bài học Tiếng Việt',
    accent: '#2D7DD2',
    check: (p) => Object.keys(p.lessonProgress).length >= 20,
  },
  {
    id: 'perfect-score',
    title: 'Điểm 10 Hoa Hồng',
    description: 'Đạt tuyệt đối 100% trong một lượt luyện tập',
    accent: '#C85A53',
    check: (p) => p.sessions.some((s) => s.total >= 5 && s.correct === s.total),
  },
  {
    id: 'spelling-star',
    title: 'Bậc Thầy Chính Tả',
    description: 'Hoàn thành 3 bài Chính tả Nghe – Viết',
    accent: '#8E5A99',
    check: (p) => p.dictationsCompleted >= 3,
  },
  {
    id: 'clean-handwriting',
    title: 'Nét Chữ Nết Người',
    description: 'Hoàn thành 5 phiên luyện tập hoặc chính tả',
    accent: '#B5651D',
    check: (p) => p.sessions.length >= 5,
  },
  {
    id: 'young-writer',
    title: 'Cây Bút Vàng Nhí',
    description: 'Lưu ít nhất 2 đoạn/bài Tập làm văn vào sổ tay',
    accent: '#E07A2F',
    check: (p) => p.essays.length >= 2,
  },
  {
    id: 'exam-hero',
    title: 'Dũng Sĩ Thi Thử',
    description: 'Hoàn thành 1 bài Thi thử tổng hợp theo khối lớp',
    accent: '#2B7A78',
    check: (p) => p.sessions.some((s) => s.mode === 'exam'),
  },
  {
    id: 'star-collector-30',
    title: 'Kho Sao Lấp Lánh',
    description: 'Tích luỹ từ 30 ngôi sao thưởng trở lên',
    accent: '#D4920B',
    check: (p) => p.stars >= 30,
  },
  {
    id: 'star-collector-100',
    title: 'Bầu Trời Ngàn Sao',
    description: 'Tích luỹ từ 100 ngôi sao thưởng trở lên',
    accent: '#D95D39',
    check: (p) => p.stars >= 100,
  },
  {
    id: 'streak-3',
    title: 'Siêng Năng 3 Ngày',
    description: 'Duy trì học Tiếng Việt 3 ngày liên tiếp',
    accent: '#2B8A6E',
    check: (p) => p.streakDays >= 3,
  },
  {
    id: 'streak-7',
    title: 'Thói Quen Vàng 7 Ngày',
    description: 'Duy trì học Tiếng Việt 7 ngày liên tiếp',
    accent: '#8E5A99',
    check: (p) => p.streakDays >= 7,
  },
];

export function evaluateUnlockedBadges(profile: StudentProfile): string[] {
  const set = new Set(profile.unlockedBadges);
  for (const b of BADGE_DEFS) {
    if (b.check(profile)) {
      set.add(b.id);
    }
  }
  return Array.from(set);
}

export function updateStreak(profile: StudentProfile, today: string): StudentProfile {
  if (profile.lastActiveDate === today) return profile;
  const last = new Date(profile.lastActiveDate + 'T00:00:00');
  const now = new Date(today + 'T00:00:00');
  const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  const nextStreak = diffDays === 1 ? profile.streakDays + 1 : 1;
  return { ...profile, streakDays: nextStreak, lastActiveDate: today };
}
