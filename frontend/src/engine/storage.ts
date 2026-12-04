import type { AppState, AvatarId, Grade, StudentProfile } from '../types/vietnamese';

const STORAGE_KEY = 'duonglap-tieng-viet-state-v1';

export interface DesktopCapabilities {
  mode: 'desktop' | 'web';
  hasWindowControls: boolean;
  maximized: boolean;
  hasTTS: boolean;
}

export function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createProfile(name: string, grade: Grade = 1, avatar: AvatarId = 'owl'): StudentProfile {
  return {
    id: `kid_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim() || 'Bé Chăm Ngoan',
    grade,
    avatar,
    stars: 0,
    xp: 0,
    streakDays: 1,
    lastActiveDate: todayKey(),
    dailyStudyMinutes: {},
    lessonProgress: {},
    mistakes: [],
    sessions: [],
    essays: [],
    unlockedBadges: [],
    dictationsCompleted: 0,
    handwritingCompleted: 0,
  };
}

export function createInitialState(): AppState {
  const defaultKid = createProfile('Bé Minh An', 1, 'owl');
  return {
    version: 1,
    activeProfileId: defaultKid.id,
    soundEnabled: true,
    parentGateEnabled: true,
    speechRate: 'normal',
    profiles: [defaultKid],
    customReadings: {},
  };
}

export function sanitizeState(raw: unknown): AppState {
  if (!raw || typeof raw !== 'object') return createInitialState();
  const data = raw as Partial<AppState>;
  if (!Array.isArray(data.profiles) || data.profiles.length === 0) {
    return createInitialState();
  }
  const profiles: StudentProfile[] = data.profiles.map((p, idx) => ({
    id: typeof p.id === 'string' && p.id ? p.id : `kid_${idx + 1}`,
    name: typeof p.name === 'string' && p.name.trim() ? p.name.trim() : `Bé ${idx + 1}`,
    grade: ([1, 2, 3, 4, 5].includes(p.grade) ? p.grade : 1) as Grade,
    avatar: (['owl', 'lotus', 'crane', 'tiger', 'rabbit', 'dragon'].includes(p.avatar) ? p.avatar : 'owl') as AvatarId,
    stars: typeof p.stars === 'number' ? p.stars : 0,
    xp: typeof p.xp === 'number' ? p.xp : 0,
    streakDays: typeof p.streakDays === 'number' ? Math.max(1, p.streakDays) : 1,
    lastActiveDate: typeof p.lastActiveDate === 'string' ? p.lastActiveDate : todayKey(),
    dailyStudyMinutes: p.dailyStudyMinutes && typeof p.dailyStudyMinutes === 'object' ? p.dailyStudyMinutes : {},
    lessonProgress: p.lessonProgress && typeof p.lessonProgress === 'object' ? p.lessonProgress : {},
    mistakes: Array.isArray(p.mistakes) ? p.mistakes.slice(0, 120) : [],
    sessions: Array.isArray(p.sessions) ? p.sessions.slice(0, 100) : [],
    essays: Array.isArray(p.essays) ? p.essays.slice(0, 60) : [],
    unlockedBadges: Array.isArray(p.unlockedBadges) ? p.unlockedBadges : [],
    dictationsCompleted: typeof p.dictationsCompleted === 'number' ? p.dictationsCompleted : 0,
    handwritingCompleted: typeof p.handwritingCompleted === 'number' ? p.handwritingCompleted : 0,
  }));

  const customReadings: Record<string, string> = {};
  if (data.customReadings && typeof data.customReadings === 'object') {
    for (const [k, v] of Object.entries(data.customReadings)) {
      if (typeof k === 'string' && typeof v === 'string' && v.trim()) {
        customReadings[k] = v;
      }
    }
  }

  const activeExists = profiles.some((p) => p.id === data.activeProfileId);
  return {
    version: 1,
    activeProfileId: activeExists ? (data.activeProfileId as string) : profiles[0].id,
    soundEnabled: typeof data.soundEnabled === 'boolean' ? data.soundEnabled : true,
    parentGateEnabled: typeof data.parentGateEnabled === 'boolean' ? data.parentGateEnabled : true,
    speechRate: data.speechRate === 'slow' ? 'slow' : 'normal',
    profiles,
    customReadings,
  };
}

export async function detectDesktopCapabilities(): Promise<DesktopCapabilities> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (res.ok) {
      const json = (await res.json()) as Record<string, unknown>;
      if (json.mode === 'desktop') {
        return {
          mode: 'desktop',
          hasWindowControls: Boolean(json.hasWindowControls),
          maximized: Boolean(json.maximized),
          hasTTS: Boolean(json.hasTTS),
        };
      }
    }
  } catch {
    // Running in web dev mode
  }
  return { mode: 'web', hasWindowControls: false, maximized: false, hasTTS: false };
}

export async function loadAppState(): Promise<AppState> {
  try {
    const res = await fetch('/api/state', { cache: 'no-store' });
    if (res.ok) {
      const text = await res.text();
      if (text && text.trim() !== 'null') {
        return sanitizeState(JSON.parse(text));
      }
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return sanitizeState(JSON.parse(saved));
    }
  } catch {
    // Ignore storage error
  }
  return createInitialState();
}

export async function saveAppState(state: AppState): Promise<void> {
  const serialized = JSON.stringify(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore quota errors
  }

  try {
    await fetch('/api/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: serialized,
    });
  } catch {
    // Web-only mode
  }
}

export async function resetAppState(): Promise<AppState> {
  const fresh = createInitialState();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  try {
    await fetch('/api/state', { method: 'DELETE' });
  } catch {
    // Web-only mode
  }
  await saveAppState(fresh);
  return fresh;
}

export async function windowMinimize(): Promise<void> {
  await fetch('/api/window/minimize', { method: 'POST' }).catch(() => undefined);
}

export async function windowToggleMaximize(): Promise<boolean> {
  try {
    const res = await fetch('/api/window/toggle-maximize', { method: 'POST' });
    if (res.ok) {
      const json = (await res.json()) as { maximized?: boolean };
      return Boolean(json.maximized);
    }
  } catch {
    // Ignore
  }
  return false;
}

export async function windowClose(): Promise<void> {
  await fetch('/api/window/close', { method: 'POST' }).catch(() => undefined);
}
