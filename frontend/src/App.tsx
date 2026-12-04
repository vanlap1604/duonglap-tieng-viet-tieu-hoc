import { useEffect, useState } from 'react';
import { HomeView } from './components/HomeView';
import { LectureLibraryView } from './components/LectureLibraryView';
import { LessonPlayerView } from './components/LessonPlayerView';
import { ParentDashboard } from './components/ParentDashboard';
import { PracticeView, type PracticeOutcome } from './components/PracticeView';
import { ProfileModal } from './components/ProfileModal';
import { RewardsView } from './components/RewardsView';
import { TopNav } from './components/TopNav';
import { WorksheetView, type WorksheetMode } from './components/WorksheetView';
import { WritingStudioView, type WritingMode } from './components/WritingStudioView';
import { evaluateUnlockedBadges, updateStreak } from './engine/gamification';
import {
  generateGradeExam,
  generateLessonQuestions,
  generateReviewFromLessons,
} from './engine/questionGenerator';
import { playCorrectSound } from './engine/sound';
import {
  createInitialState,
  createProfile,
  detectDesktopCapabilities,
  loadAppState,
  resetAppState,
  saveAppState,
  todayKey,
  windowClose,
  windowMinimize,
  windowToggleMaximize,
  type DesktopCapabilities,
} from './engine/storage';
import type {
  ActiveTab,
  AppState,
  AvatarId,
  EssayEntry,
  ExerciseQuestion,
  Grade,
  LessonItem,
  StudentProfile,
} from './types/vietnamese';

interface ActivePracticeConfig {
  mode: 'lesson' | 'exam' | 'review';
  grade: Grade;
  title: string;
  lessonId?: string;
  reviewLessonIds?: string[];
  questions: ExerciseQuestion[];
}

export default function App() {
  const [state, setState] = useState<AppState>(() => createInitialState());
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [lessonReturnTab, setLessonReturnTab] = useState<'home' | 'lectures'>('home');
  const [selectedGrade, setSelectedGrade] = useState<Grade>(1);
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);
  const [practiceConfig, setPracticeConfig] = useState<ActivePracticeConfig | null>(null);
  const [writingLaunch, setWritingLaunch] = useState<{ mode: WritingMode; lesson?: LessonItem }>({
    mode: 'dictation',
  });
  const [worksheetLaunch, setWorksheetLaunch] = useState<{ mode: WorksheetMode; lesson?: LessonItem }>({
    mode: 'combined',
  });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [desktopCaps, setDesktopCaps] = useState<DesktopCapabilities>({
    mode: 'web',
    hasWindowControls: false,
    maximized: false,
    hasTTS: false,
  });
  const [isMaximized, setIsMaximized] = useState(false);

  // Hydrate persisted state and detect desktop capabilities
  useEffect(() => {
    let active = true;
    void (async () => {
      const [loadedState, caps] = await Promise.all([loadAppState(), detectDesktopCapabilities()]);
      if (!active) return;
      setState(loadedState);
      const currentProfile =
        loadedState.profiles.find((p) => p.id === loadedState.activeProfileId) ?? loadedState.profiles[0];
      if (currentProfile) {
        setSelectedGrade(currentProfile.grade);
      }
      setDesktopCaps(caps);
      setIsMaximized(caps.maximized);
      setLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Auto-save whenever state updates
  useEffect(() => {
    if (!loaded) return;
    void saveAppState(state);
  }, [state, loaded]);

  // Daily study-time tracker (1 minute heartbeat while app is visible)
  useEffect(() => {
    if (!loaded) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const day = todayKey();
      setState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => {
          if (p.id !== prev.activeProfileId) return p;
          const updated = updateStreak(p, day);
          return {
            ...updated,
            dailyStudyMinutes: {
              ...updated.dailyStudyMinutes,
              [day]: (updated.dailyStudyMinutes[day] ?? 0) + 1,
            },
          };
        }),
      }));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [loaded]);

  const activeProfile: StudentProfile =
    state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0];

  const mutateActiveProfile = (updater: (p: StudentProfile) => StudentProfile) => {
    const today = todayKey();
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => {
        if (p.id !== prev.activeProfileId) return p;
        const withStreak = updateStreak(p, today);
        const next = updater(withStreak);
        return {
          ...next,
          unlockedBadges: evaluateUnlockedBadges(next),
        };
      }),
    }));
  };

  const handleOpenLesson = (lesson: LessonItem, fromTab: 'home' | 'lectures' = 'home') => {
    setActiveLesson(lesson);
    setSelectedGrade(lesson.grade);
    setLessonReturnTab(fromTab);
    setActiveTab('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkLessonRead = (lesson: LessonItem) => {
    playCorrectSound(state.soundEnabled);
    mutateActiveProfile((p) => {
      const prevProg = p.lessonProgress[lesson.id];
      if (prevProg?.readCompleted) return p;
      return {
        ...p,
        stars: p.stars + 1,
        xp: p.xp + 15,
        lessonProgress: {
          ...p.lessonProgress,
          [lesson.id]: {
            lessonId: lesson.id,
            readCompleted: true,
            attempts: prevProg?.attempts ?? 0,
            correct: prevProg?.correct ?? 0,
            bestScore: prevProg?.bestScore ?? 0,
            stars: Math.max(prevProg?.stars ?? 0, 1),
            lastStudiedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const handleStartLessonPractice = (lesson: LessonItem) => {
    const qs = generateLessonQuestions(lesson, 8);
    setActiveLesson(lesson);
    setPracticeConfig({
      mode: 'lesson',
      grade: lesson.grade,
      title: `Lớp ${lesson.grade} · ${lesson.lessonNumber}: ${lesson.title}`,
      lessonId: lesson.id,
      questions: qs,
    });
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartGradeExam = (grade: Grade) => {
    const qs = generateGradeExam(grade, 15);
    setPracticeConfig({
      mode: 'exam',
      grade,
      title: `Thi thử tổng hợp Tiếng Việt Lớp ${grade}`,
      questions: qs,
    });
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartWeakReview = (lessonIds: string[]) => {
    const qs = generateReviewFromLessons(lessonIds, 10);
    if (qs.length === 0) return;
    setPracticeConfig({
      mode: 'review',
      grade: activeProfile.grade,
      title: 'Ôn tập chuyên sâu các bài cần củng cố',
      reviewLessonIds: lessonIds,
      questions: qs,
    });
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeComplete = (outcome: PracticeOutcome) => {
    const xpGain = outcome.correct * 8 + outcome.starsEarned * 10;
    mutateActiveProfile((p) => {
      const nextProgress = { ...p.lessonProgress };
      if (outcome.lessonId) {
        const prev = nextProgress[outcome.lessonId];
        const scorePct = Math.round((outcome.correct / Math.max(1, outcome.total)) * 100);
        nextProgress[outcome.lessonId] = {
          lessonId: outcome.lessonId,
          readCompleted: prev?.readCompleted ?? true,
          attempts: (prev?.attempts ?? 0) + outcome.total,
          correct: (prev?.correct ?? 0) + outcome.correct,
          bestScore: Math.max(prev?.bestScore ?? 0, scorePct),
          stars: Math.max(prev?.stars ?? 0, outcome.starsEarned),
          lastStudiedAt: new Date().toISOString(),
        };
      }
      const session = {
        id: `s_${Date.now()}`,
        mode: outcome.mode,
        grade: outcome.grade,
        title: outcome.title,
        lessonId: outcome.lessonId,
        total: outcome.total,
        correct: outcome.correct,
        starsEarned: outcome.starsEarned,
        durationSec: outcome.durationSec,
        createdAt: new Date().toISOString(),
      };
      return {
        ...p,
        stars: p.stars + outcome.starsEarned,
        xp: p.xp + xpGain,
        lessonProgress: nextProgress,
        mistakes: [...outcome.mistakes, ...p.mistakes].slice(0, 120),
        sessions: [session, ...p.sessions].slice(0, 100),
      };
    });
  };

  const handleRestartPractice = () => {
    if (!practiceConfig) return;
    if (practiceConfig.mode === 'lesson' && activeLesson) {
      handleStartLessonPractice(activeLesson);
    } else if (practiceConfig.mode === 'exam') {
      handleStartGradeExam(practiceConfig.grade);
    } else if (practiceConfig.reviewLessonIds) {
      handleStartWeakReview(practiceConfig.reviewLessonIds);
    }
  };

  const handleCompleteDictation = (lesson: LessonItem, accuracy: number) => {
    const stars = accuracy >= 90 ? 3 : accuracy >= 75 ? 2 : 1;
    mutateActiveProfile((p) => ({
      ...p,
      stars: p.stars + stars,
      xp: p.xp + Math.round(accuracy * 0.4),
      dictationsCompleted: p.dictationsCompleted + 1,
      sessions: [
        {
          id: `d_${Date.now()}`,
          mode: 'dictation' as const,
          grade: lesson.grade,
          title: `Chính tả: ${lesson.title}`,
          lessonId: lesson.id,
          total: 100,
          correct: accuracy,
          starsEarned: stars,
          durationSec: 60,
          createdAt: new Date().toISOString(),
        },
        ...p.sessions,
      ].slice(0, 100),
    }));
  };

  const handleSaveEssay = (entry: EssayEntry) => {
    mutateActiveProfile((p) => ({
      ...p,
      stars: p.stars + 2,
      xp: p.xp + 25,
      essays: [entry, ...p.essays].slice(0, 60),
    }));
  };

  const handleDeleteEssay = (id: string) => {
    mutateActiveProfile((p) => ({
      ...p,
      essays: p.essays.filter((e) => e.id !== id),
    }));
  };

  const handleOpenHandwritingA4 = (lesson?: LessonItem) => {
    if (lesson) setSelectedGrade(lesson.grade);
    setWorksheetLaunch({ mode: 'handwriting-a4', lesson });
    setActiveTab('worksheet');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateProfile = (name: string, grade: Grade, avatar: AvatarId) => {
    const np = createProfile(name, grade, avatar);
    setState((prev) => ({
      ...prev,
      activeProfileId: np.id,
      profiles: [...prev.profiles, np],
    }));
    setSelectedGrade(grade);
  };

  const handleDeleteProfile = (id: string) => {
    setState((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const remaining = prev.profiles.filter((p) => p.id !== id);
      const nextActive = prev.activeProfileId === id ? remaining[0].id : prev.activeProfileId;
      return { ...prev, activeProfileId: nextActive, profiles: remaining };
    });
  };

  const handleSaveCustomReading = (lessonId: string, text: string | null) => {
    setState((prev) => {
      const nextCustom = { ...(prev.customReadings ?? {}) };
      if (!text || !text.trim()) {
        delete nextCustom[lessonId];
      } else {
        nextCustom[lessonId] = text.trim();
      }
      return { ...prev, customReadings: nextCustom };
    });
  };

  return (
    <div className="app-shell">
      <TopNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        profile={activeProfile}
        soundEnabled={state.soundEnabled}
        onToggleSound={() => setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
        onOpenProfiles={() => setShowProfileModal(true)}
        desktopCaps={desktopCaps}
        isMaximized={isMaximized}
        onMinimize={() => void windowMinimize()}
        onToggleMaximize={() => void windowToggleMaximize().then(setIsMaximized)}
        onCloseWindow={() => void windowClose()}
      />

      <main className="app-main">
        {activeTab === 'home' && (
          <HomeView
            selectedGrade={selectedGrade}
            onSelectGrade={setSelectedGrade}
            profile={activeProfile}
            onOpenLesson={(l) => handleOpenLesson(l, 'home')}
            onStartExam={handleStartGradeExam}
            onOpenWriting={(g) => {
              setSelectedGrade(g);
              setWritingLaunch({ mode: 'dictation' });
              setActiveTab('writing');
            }}
            onOpenWorksheet={(g) => {
              setSelectedGrade(g);
              setWorksheetLaunch({ mode: 'combined' });
              setActiveTab('worksheet');
            }}
          />
        )}

        {activeTab === 'lectures' && (
          <LectureLibraryView
            selectedGrade={selectedGrade}
            onSelectGrade={setSelectedGrade}
            profile={activeProfile}
            speechRate={state.speechRate}
            customReadings={state.customReadings}
            onOpenLesson={(l) => handleOpenLesson(l, 'lectures')}
            onStartPractice={handleStartLessonPractice}
          />
        )}

        {activeTab === 'lesson' && activeLesson && (
          <LessonPlayerView
            lesson={activeLesson}
            progress={activeProfile.lessonProgress[activeLesson.id]}
            speechRate={state.speechRate}
            customReadingText={state.customReadings?.[activeLesson.id]}
            onSaveCustomReading={handleSaveCustomReading}
            onChangeSpeechRate={(rate) => setState((prev) => ({ ...prev, speechRate: rate }))}
            onBack={() => setActiveTab(lessonReturnTab)}
            onSelectLesson={(l) => handleOpenLesson(l, lessonReturnTab)}
            onMarkRead={handleMarkLessonRead}
            onStartPractice={handleStartLessonPractice}
            onJumpToWriting={(lesson, mode) => {
              setWritingLaunch({ mode, lesson });
              setActiveTab('writing');
            }}
            onOpenHandwritingA4={(lesson) => handleOpenHandwritingA4(lesson)}
          />
        )}

        {activeTab === 'practice' && practiceConfig && (
          <PracticeView
            mode={practiceConfig.mode}
            grade={practiceConfig.grade}
            title={practiceConfig.title}
            lessonId={practiceConfig.lessonId}
            questions={practiceConfig.questions}
            soundEnabled={state.soundEnabled}
            onExit={() => setActiveTab(activeLesson && practiceConfig.mode === 'lesson' ? 'lesson' : 'home')}
            onComplete={handlePracticeComplete}
            onRestart={handleRestartPractice}
          />
        )}

        {activeTab === 'writing' && (
          <WritingStudioView
            grade={selectedGrade}
            initialMode={writingLaunch.mode}
            initialLesson={writingLaunch.lesson}
            soundEnabled={state.soundEnabled}
            savedEssays={activeProfile.essays}
            onBack={() => setActiveTab('home')}
            onOpenHandwritingA4={(lesson) => handleOpenHandwritingA4(lesson)}
            onCompleteDictation={handleCompleteDictation}
            onSaveEssay={handleSaveEssay}
            onDeleteEssay={handleDeleteEssay}
          />
        )}

        {activeTab === 'worksheet' && (
          <WorksheetView
            initialGrade={selectedGrade}
            initialMode={worksheetLaunch.mode}
            initialLesson={worksheetLaunch.lesson}
            studentName={activeProfile.name}
            customReadings={state.customReadings}
          />
        )}

        {activeTab === 'rewards' && <RewardsView profile={activeProfile} />}

        {activeTab === 'parent' && (
          <ParentDashboard
            state={state}
            profile={activeProfile}
            onUpdateProfileInfo={(name, grade) => {
              mutateActiveProfile((p) => ({ ...p, name: name.trim() || p.name, grade }));
              setSelectedGrade(grade);
            }}
            onToggleParentGate={() =>
              setState((prev) => ({ ...prev, parentGateEnabled: !prev.parentGateEnabled }))
            }
            onStartWeakReview={handleStartWeakReview}
            onImportState={(next) => {
              setState(next);
              const prof = next.profiles.find((p) => p.id === next.activeProfileId) ?? next.profiles[0];
              if (prof) setSelectedGrade(prof.grade);
            }}
            onResetAll={() => {
              void resetAppState().then((fresh) => {
                setState(fresh);
                setSelectedGrade(1);
                setActiveLesson(null);
                setActiveTab('home');
              });
            }}
          />
        )}
      </main>

      {showProfileModal && (
        <ProfileModal
          profiles={state.profiles}
          activeProfileId={state.activeProfileId}
          onSelect={(id) => {
            setState((prev) => ({ ...prev, activeProfileId: id }));
            const found = state.profiles.find((p) => p.id === id);
            if (found) setSelectedGrade(found.grade);
          }}
          onCreate={handleCreateProfile}
          onDelete={handleDeleteProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}
