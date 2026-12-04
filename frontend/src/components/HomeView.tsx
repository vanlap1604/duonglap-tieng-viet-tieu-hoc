import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  PenTool,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ALL_CHAPTERS,
  ALL_LESSONS,
  GRADE_METAS,
  getChaptersByGrade,
  getGradeMeta,
  getLessonsByGrade,
} from '../data/curriculum';
import type { Grade, LessonItem, Semester, StudentProfile } from '../types/vietnamese';

interface HomeViewProps {
  selectedGrade: Grade;
  onSelectGrade: (g: Grade) => void;
  profile: StudentProfile;
  onOpenLesson: (lesson: LessonItem) => void;
  onStartExam: (grade: Grade) => void;
  onOpenWriting: (grade: Grade) => void;
  onOpenWorksheet: (grade: Grade) => void;
}

export function HomeView({
  selectedGrade,
  onSelectGrade,
  profile,
  onOpenLesson,
  onStartExam,
  onOpenWriting,
  onOpenWorksheet,
}: HomeViewProps) {
  const [semesterFilter, setSemesterFilter] = useState<'all' | Semester>(1);
  const [query, setQuery] = useState('');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});

  const gradeMeta = getGradeMeta(selectedGrade);
  const chapters = useMemo(
    () => getChaptersByGrade(selectedGrade, semesterFilter === 'all' ? undefined : semesterFilter),
    [selectedGrade, semesterFilter],
  );

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters
      .map((ch) => ({
        ...ch,
        lessons: ch.lessons.filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            l.lessonNumber.toLowerCase().includes(q) ||
            (l.grammarFocus ?? '').toLowerCase().includes(q) ||
            (l.spellingFocus ?? '').toLowerCase().includes(q) ||
            (l.writingFocus ?? '').toLowerCase().includes(q) ||
            (l.phonics ?? []).some((p) => p.toLowerCase().includes(q)) ||
            (l.week ? `tuần ${l.week}`.includes(q) : false),
        ),
      }))
      .filter((ch) => ch.lessons.length > 0);
  }, [chapters, query]);

  const toggleChapter = (id: string) => {
    setExpandedChapters((prev) => ({ ...prev, [id]: !(prev[id] ?? false) }));
  };

  const isChapterOpen = (chId: string, idx: number): boolean => {
    if (query.trim().length > 0) return true;
    if (expandedChapters[chId] !== undefined) return expandedChapters[chId];
    return idx === 0;
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="home-hero">
        <div>
          <div className="hero-kicker">
            Bộ SGK Thống Nhất Toàn Quốc 2026–2027 · Kết Nối Tri Thức Với Cuộc Sống
          </div>
          <h1 className="hero-title">
            Xin chào {profile.name}! Hôm nay mình học {gradeMeta.label} nhé
          </h1>
          <p className="hero-desc">
            Trọn bộ <strong>5 khối lớp</strong> · <strong>{ALL_CHAPTERS.length} chương/chủ điểm</strong> ·{' '}
            <strong>{ALL_LESSONS.length} bài học</strong> bám sát từng trang SGK Tiếng Việt mới nhất — kèm giọng đọc nữ
            miền Bắc truyền cảm, luyện chính tả – tập làm văn và in phiếu tập viết ô li A4 viết tay thực tế.
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            id="btn-start-grade-exam"
            onClick={() => onStartExam(selectedGrade)}
          >
            <Clock size={16} /> Thi thử {gradeMeta.label}
          </button>
          <button
            type="button"
            className="btn btn-jade"
            id="btn-open-writing-studio"
            onClick={() => onOpenWriting(selectedGrade)}
          >
            <PenTool size={16} /> Chính tả & Làm văn
          </button>
          <button
            type="button"
            className="btn btn-outline"
            id="btn-open-worksheet"
            onClick={() => onOpenWorksheet(selectedGrade)}
          >
            <FileText size={16} /> In phiếu A4 & Tập viết
          </button>
        </div>
      </section>

      {/* Grade Selector Strip */}
      <section className="grade-strip" aria-label="Chọn khối lớp">
        {GRADE_METAS.map((meta) => {
          const allInGrade = getLessonsByGrade(meta.grade);
          const doneCount = allInGrade.filter((l) => {
            const p = profile.lessonProgress[l.id];
            return p && (p.readCompleted || p.attempts > 0);
          }).length;
          const pct = Math.round((doneCount / Math.max(1, allInGrade.length)) * 100);
          const isActive = meta.grade === selectedGrade;
          return (
            <button
              key={meta.grade}
              id={`grade-btn-${meta.grade}`}
              type="button"
              className={`grade-card ${isActive ? 'active' : ''}`}
              style={
                {
                  '--grade-accent': meta.color,
                  '--grade-soft': meta.softBg,
                } as React.CSSProperties
              }
              onClick={() => onSelectGrade(meta.grade)}
            >
              <div className="grade-card-top">
                <span className="grade-name">{meta.label}</span>
                <span className="grade-count">{allInGrade.length} bài</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)', minHeight: 34 }}>{meta.tagline}</div>
              <div className="grade-mini-bar">
                <div className="grade-mini-fill" style={{ width: `${pct}%`, background: meta.color }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 700 }}>
                Đã học {doneCount}/{allInGrade.length} bài ({pct}%)
              </div>
            </button>
          );
        })}
      </section>

      {/* Semester Switcher & Search */}
      <div className="toolbar-row">
        <div className="segmented" role="tablist" aria-label="Chọn tập sách">
          <button
            type="button"
            className={`seg-btn ${semesterFilter === 1 ? 'active' : ''}`}
            onClick={() => setSemesterFilter(1)}
            id="sem-tab-1"
          >
            Tập 1 (Học kì 1)
          </button>
          <button
            type="button"
            className={`seg-btn ${semesterFilter === 2 ? 'active' : ''}`}
            onClick={() => setSemesterFilter(2)}
            id="sem-tab-2"
          >
            Tập 2 (Học kì 2)
          </button>
          <button
            type="button"
            className={`seg-btn ${semesterFilter === 'all' ? 'active' : ''}`}
            onClick={() => setSemesterFilter('all')}
            id="sem-tab-all"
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
            placeholder={`Tìm bài ${gradeMeta.label}: tên bài, tuần, ngữ pháp...`}
            aria-label="Tìm kiếm bài học"
          />
        </div>
      </div>

      {/* Chapters & Lessons */}
      <div className="chapter-stack">
        {filteredChapters.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 36 }}>
            <Sparkles size={28} color="var(--brand-primary)" />
            <h3 style={{ margin: '10px 0 4px' }}>Không tìm thấy bài học phù hợp</h3>
            <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
              Hãy thử gõ từ khoá khác hoặc chuyển sang tab <strong>Cả năm</strong> nhé!
            </p>
          </div>
        ) : (
          filteredChapters.map((chapter, idx) => {
            const open = isChapterOpen(chapter.id, idx);
            const completedInChapter = chapter.lessons.filter((l) => {
              const pr = profile.lessonProgress[l.id];
              return pr && (pr.readCompleted || pr.stars > 0);
            }).length;

            return (
              <section key={chapter.id} className="chapter-box">
                <button
                  type="button"
                  className="chapter-header"
                  onClick={() => toggleChapter(chapter.id)}
                  aria-expanded={open}
                >
                  <div className="chapter-badge" style={{ background: chapter.accent }}>
                    {chapter.semester === 1 ? `T1` : `T2`}
                  </div>
                  <div className="chapter-info">
                    <h2 className="chapter-title">{chapter.title}</h2>
                    <p className="chapter-sub">{chapter.subtitle}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        fontSize: 12.5,
                        fontWeight: 800,
                        color: 'var(--brand-jade)',
                        background: 'var(--brand-jade-soft)',
                        padding: '4px 10px',
                        borderRadius: 99,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {completedInChapter}/{chapter.lessons.length} bài
                    </span>
                    {open ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </div>
                </button>

                {open && (
                  <div className="lesson-grid">
                    {chapter.lessons.map((lesson) => {
                      const prog = profile.lessonProgress[lesson.id];
                      const stars = prog?.stars ?? 0;
                      const subtitleText =
                        lesson.grammarFocus ||
                        lesson.spellingFocus ||
                        lesson.writingFocus ||
                        (lesson.sampleWords ? `Từ mẫu: ${lesson.sampleWords.slice(0, 3).join(', ')}` : '');

                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          className="lesson-tile"
                          onClick={() => onOpenLesson(lesson)}
                        >
                          <div className="lesson-tile-top">
                            <span className="lesson-num">
                              {lesson.lessonNumber}
                              {lesson.week ? ` · Tuần ${lesson.week}` : ''}
                            </span>
                            {lesson.page && <span className="lesson-page">Tr. {lesson.page}</span>}
                          </div>

                          <div className="lesson-title">{lesson.title}</div>

                          {subtitleText && <div className="lesson-meta">{subtitleText}</div>}

                          <div className="lesson-tile-foot">
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: 12,
                                fontWeight: 700,
                                color: prog?.readCompleted ? 'var(--brand-jade)' : 'var(--ink-muted)',
                              }}
                            >
                              {prog?.readCompleted ? (
                                <>
                                  <CheckCircle2 size={14} /> Đã học
                                </>
                              ) : (
                                <>
                                  <BookOpen size={14} /> Vào học
                                </>
                              )}
                            </span>

                            <span className="star-row" aria-label={`${stars} trên 3 sao`}>
                              {[1, 2, 3].map((n) => (
                                <Star
                                  key={n}
                                  size={14}
                                  fill={n <= stars ? '#E0A116' : 'none'}
                                  color={n <= stars ? '#E0A116' : '#D5C7B6'}
                                />
                              ))}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
