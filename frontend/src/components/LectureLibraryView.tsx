import { BookOpen, CheckCircle2, GraduationCap, PlayCircle, Search, Square, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { GRADE_METAS, getChaptersByGrade } from '../data/curriculum';
import { getReadingForLesson } from '../data/readings';
import { buildLessonStudyPack } from '../engine/lessonContent';
import { vietnameseSpeaker } from '../engine/speech';
import type { Grade, LessonItem, Semester, StudentProfile } from '../types/vietnamese';

interface LectureLibraryViewProps {
  selectedGrade: Grade;
  onSelectGrade: (g: Grade) => void;
  profile: StudentProfile;
  speechRate: 'slow' | 'normal';
  customReadings?: Record<string, string>;
  onOpenLesson: (lesson: LessonItem) => void;
  onStartPractice: (lesson: LessonItem) => void;
}

export function LectureLibraryView({
  selectedGrade,
  onSelectGrade,
  profile,
  speechRate,
  customReadings,
  onOpenLesson,
  onStartPractice,
}: LectureLibraryViewProps) {
  const [semester, setSemester] = useState<'all' | Semester>(1);
  const [query, setQuery] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      vietnameseSpeaker.stop();
    };
  }, []);

  const chapters = useMemo(
    () => getChaptersByGrade(selectedGrade, semester === 'all' ? undefined : semester),
    [selectedGrade, semester],
  );

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters
      .map((ch) => ({
        ...ch,
        lessons: ch.lessons.filter((l) => {
          const reading = getReadingForLesson(l.id);
          return (
            l.title.toLowerCase().includes(q) ||
            l.lessonNumber.toLowerCase().includes(q) ||
            (l.grammarFocus ?? '').toLowerCase().includes(q) ||
            (l.spellingFocus ?? '').toLowerCase().includes(q) ||
            (l.phonics ?? []).some((p) => p.toLowerCase().includes(q)) ||
            (reading?.passage ?? '').toLowerCase().includes(q)
          );
        }),
      }))
      .filter((ch) => ch.lessons.length > 0);
  }, [chapters, query]);

  const handleTogglePreviewAudio = (lesson: LessonItem) => {
    if (playingId === lesson.id) {
      vietnameseSpeaker.stop();
      setPlayingId(null);
      return;
    }
    const pack = buildLessonStudyPack(lesson, customReadings?.[lesson.id]);
    setPlayingId(lesson.id);
    void vietnameseSpeaker.speak(pack.readingAudioScript, {
      speed: speechRate,
      onEnd: () => setPlayingId(null),
      onError: () => setPlayingId(null),
    });
  };

  return (
    <div>
      <section className="home-hero">
        <div>
          <div className="hero-kicker">Thư Viện 376 Bài Đọc & Bài Giảng · Giọng Đọc Truyền Cảm</div>
          <h1 className="hero-title">Kho Bài Giảng Tiếng Việt Lớp {selectedGrade}</h1>
          <p className="hero-desc">
            Trọn bộ bài đọc theo từng chương, từng bài sách giáo khoa Kết nối tri thức 2026–2027, có giọng đọc mẫu nữ
            miền Bắc ngắt nhịp truyền cảm, bảng đánh vần, giải nghĩa từ ngữ và kiến thức chính tả – ngữ pháp trọng tâm.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {GRADE_METAS.map((m) => (
            <button
              key={m.grade}
              type="button"
              className={`btn btn-sm ${selectedGrade === m.grade ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onSelectGrade(m.grade)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </section>

      <div className="toolbar-row">
        <div className="segmented">
          <button
            type="button"
            className={`seg-btn ${semester === 1 ? 'active' : ''}`}
            onClick={() => setSemester(1)}
          >
            Tập 1 (Học kì 1)
          </button>
          <button
            type="button"
            className={`seg-btn ${semester === 2 ? 'active' : ''}`}
            onClick={() => setSemester(2)}
          >
            Tập 2 (Học kì 2)
          </button>
          <button
            type="button"
            className={`seg-btn ${semester === 'all' ? 'active' : ''}`}
            onClick={() => setSemester('all')}
          >
            Cả năm
          </button>
        </div>

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Tìm tên bài hoặc nội dung bài đọc Lớp ${selectedGrade}...`}
            aria-label="Tìm kiếm bài giảng"
          />
        </div>
      </div>

      <div className="chapter-stack">
        {filteredChapters.map((ch) => (
          <section key={ch.id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div className="chapter-badge" style={{ background: ch.accent }}>
                <GraduationCap size={18} />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{ch.title}</h2>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--ink-secondary)' }}>{ch.subtitle}</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              {ch.lessons.map((lesson) => {
                const prog = profile.lessonProgress[lesson.id];
                const isPlaying = playingId === lesson.id;
                const reading = getReadingForLesson(lesson.id);
                const previewText = customReadings?.[lesson.id] || reading?.passage || '';
                return (
                  <div
                    key={lesson.id}
                    style={{
                      border: '1px solid var(--border-soft)',
                      background: 'var(--bg-paper)',
                      borderRadius: 14,
                      padding: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className="lesson-num">
                          {lesson.lessonNumber}
                          {lesson.week ? ` · Tuần ${lesson.week}` : ''}
                        </span>
                        {reading && <span className="genre-badge">{reading.genre}</span>}
                      </div>
                      {prog?.readCompleted && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 12,
                            fontWeight: 700,
                            color: 'var(--brand-jade)',
                          }}
                        >
                          <CheckCircle2 size={14} /> Đã học
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--ink-primary)' }}>{lesson.title}</div>

                    {previewText && <div className="reading-excerpt">{previewText}</div>}

                    {(lesson.grammarFocus || lesson.spellingFocus) && (
                      <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ink-muted)' }}>
                        {lesson.grammarFocus || lesson.spellingFocus}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 4 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => onOpenLesson(lesson)}
                      >
                        <BookOpen size={14} /> Đọc bài & Học
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${isPlaying ? 'btn-danger' : 'btn-jade'}`}
                        title={isPlaying ? 'Dừng nghe' : 'Nghe giọng đọc mẫu'}
                        onClick={() => handleTogglePreviewAudio(lesson)}
                      >
                        {isPlaying ? <Square size={13} /> : <Volume2 size={14} />}
                      </button>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        title="Luyện tập nhanh bài này"
                        onClick={() => onStartPractice(lesson)}
                      >
                        <PlayCircle size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
