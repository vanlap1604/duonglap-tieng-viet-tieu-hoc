import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  PenTool,
  Printer,
  Save,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getLessonsByGrade } from '../data/curriculum';
import { ESSAY_GUIDES } from '../data/spellingRules';
import { buildLessonStudyPack } from '../engine/lessonContent';
import { gradeDictation, type DictationGradeResult } from '../engine/questionGenerator';
import { playCelebrationSound, playCorrectSound } from '../engine/sound';
import { vietnameseSpeaker } from '../engine/speech';
import type { EssayEntry, Grade, LessonItem } from '../types/vietnamese';

export type WritingMode = 'dictation' | 'essay';

interface WritingStudioViewProps {
  grade: Grade;
  initialMode?: WritingMode;
  initialLesson?: LessonItem;
  soundEnabled: boolean;
  savedEssays: EssayEntry[];
  onBack: () => void;
  onOpenHandwritingA4: (lesson?: LessonItem) => void;
  onCompleteDictation: (lesson: LessonItem, accuracy: number) => void;
  onSaveEssay: (entry: EssayEntry) => void;
  onDeleteEssay: (id: string) => void;
}

export function WritingStudioView({
  grade,
  initialMode = 'dictation',
  initialLesson,
  soundEnabled,
  savedEssays,
  onBack,
  onOpenHandwritingA4,
  onCompleteDictation,
  onSaveEssay,
  onDeleteEssay,
}: WritingStudioViewProps) {
  const [mode, setMode] = useState<WritingMode>(initialMode);
  const [activeGrade, setActiveGrade] = useState<Grade>(initialLesson?.grade ?? grade);

  const gradeLessons = useMemo(() => getLessonsByGrade(activeGrade), [activeGrade]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(initialLesson?.id ?? gradeLessons[0]?.id ?? '');

  useEffect(() => {
    if (initialLesson) {
      setActiveGrade(initialLesson.grade);
      setSelectedLessonId(initialLesson.id);
    }
  }, [initialLesson]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!gradeLessons.some((l) => l.id === selectedLessonId) && gradeLessons[0]) {
      setSelectedLessonId(gradeLessons[0].id);
    }
  }, [gradeLessons, selectedLessonId]);

  const activeLesson = useMemo(
    () => gradeLessons.find((l) => l.id === selectedLessonId) ?? gradeLessons[0],
    [gradeLessons, selectedLessonId],
  );
  const pack = useMemo(() => (activeLesson ? buildLessonStudyPack(activeLesson) : undefined), [activeLesson]);

  // ---------- MODE 1: CHÍNH TẢ NGHE - VIẾT ----------
  const [dictationInput, setDictationInput] = useState('');
  const [dictationResult, setDictationResult] = useState<DictationGradeResult | null>(null);
  const [showDictationSource, setShowDictationSource] = useState(false);

  useEffect(() => {
    setDictationInput('');
    setDictationResult(null);
    setShowDictationSource(false);
  }, [selectedLessonId]);

  const handleCheckDictation = () => {
    if (!pack || !activeLesson || !dictationInput.trim()) return;
    const res = gradeDictation(pack.dictationText, dictationInput);
    setDictationResult(res);
    if (res.accuracy >= 80) {
      playCelebrationSound(soundEnabled);
    } else {
      playCorrectSound(soundEnabled);
    }
    onCompleteDictation(activeLesson, res.accuracy);
  };

  // ---------- MODE 2: GÓC TẬP LÀM VĂN ----------
  const matchingGuide = useMemo(() => {
    if (pack?.essayGuide) return pack.essayGuide;
    return ESSAY_GUIDES.find((g) => activeGrade >= g.gradeMin && activeGrade <= g.gradeMax) ?? ESSAY_GUIDES[0];
  }, [pack, activeGrade]);

  const [essayTitle, setEssayTitle] = useState('');
  const [essayBody, setEssayBody] = useState('');
  const [showSample, setShowSample] = useState(false);
  const [essaySavedToast, setEssaySavedToast] = useState('');

  useEffect(() => {
    setEssayTitle(activeLesson?.writingFocus || matchingGuide.title);
  }, [activeLesson?.id, activeLesson?.writingFocus, matchingGuide.title]);

  const wordCount = useMemo(
    () =>
      essayBody
        .trim()
        .split(/\s+/)
        .filter(Boolean).length,
    [essayBody],
  );

  const handleSaveEssayClick = () => {
    if (!essayBody.trim()) return;
    const entry: EssayEntry = {
      id: `essay_${Date.now()}`,
      lessonId: activeLesson?.id,
      lessonTitle: activeLesson ? `${activeLesson.lessonNumber}: ${activeLesson.title}` : matchingGuide.title,
      grade: activeGrade,
      title: essayTitle.trim() || matchingGuide.title,
      content: essayBody.trim(),
      wordCount,
      updatedAt: new Date().toISOString(),
    };
    onSaveEssay(entry);
    playCelebrationSound(soundEnabled);
    setEssaySavedToast('Đã lưu bài văn vào Sổ Tay Tập Làm Văn và tặng +2 sao thưởng!');
    window.setTimeout(() => setEssaySavedToast(''), 4000);
  };

  return (
    <div>
      <div className="lesson-topbar">
        <button type="button" className="btn btn-soft btn-sm" onClick={onBack}>
          <ArrowLeft size={15} /> Về mục Học tập
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onOpenHandwritingA4(activeLesson)}
        >
          <Printer size={15} /> In phiếu Tập viết Ô li A4 (viết tay)
        </button>
      </div>

      {/* Header & Mode Switcher */}
      <div className="paper-card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <div className="hero-kicker">Thực Hành Nghe – Viết Chính Tả & Tập Làm Văn</div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
              Chính Tả Nghe – Viết & Góc Tập Làm Văn
            </h1>
          </div>

          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${mode === 'dictation' ? 'active' : ''}`}
              onClick={() => setMode('dictation')}
            >
              1. Chính Tả Nghe – Viết
            </button>
            <button
              type="button"
              className={`seg-btn ${mode === 'essay' ? 'active' : ''}`}
              onClick={() => setMode('essay')}
            >
              2. Góc Tập Làm Văn
            </button>
          </div>
        </div>

        {/* Grade & Lesson Picker */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14, alignItems: 'center' }}>
          <label style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-secondary)' }}>
            Khối lớp:
            <select
              value={activeGrade}
              onChange={(e) => setActiveGrade(Number(e.target.value) as Grade)}
              style={{
                marginLeft: 8,
                padding: '7px 12px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: '#fff',
                fontWeight: 700,
              }}
            >
              {[1, 2, 3, 4, 5].map((g) => (
                <option key={g} value={g}>
                  Lớp {g}
                </option>
              ))}
            </select>
          </label>

          <label style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-secondary)', flex: 1, minWidth: 220 }}>
            Bài học SGK:
            <select
              value={selectedLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              style={{
                marginLeft: 8,
                padding: '7px 12px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: '#fff',
                fontWeight: 700,
                maxWidth: '100%',
              }}
            >
              {gradeLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  Tập {l.semester} · {l.lessonNumber}: {l.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* ==================== MODE 1: CHÍNH TẢ NGHE - VIẾT ==================== */}
      {mode === 'dictation' && pack && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{pack.dictationTitle}</h2>
              <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                Bấm nút nghe Cô đọc chậm từng cụm từ, gõ lại cẩn thận vào khung bên dưới rồi bấm Chấm chính tả!
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-jade btn-sm"
                onClick={() => void vietnameseSpeaker.speak(pack.dictationText, { speed: 'slow' })}
              >
                <Volume2 size={15} /> Nghe Cô đọc chậm (Chính tả)
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => setShowDictationSource((s) => !s)}
              >
                {showDictationSource ? 'Ẩn văn bản mẫu' : 'Xem văn bản mẫu'}
              </button>
            </div>
          </div>

          {showDictationSource && (
            <div className="reading-passage" style={{ marginBottom: 14, fontSize: 16.5 }}>
              {pack.dictationText}
            </div>
          )}

          <textarea
            className="lined-textarea"
            value={dictationInput}
            onChange={(e) => setDictationInput(e.target.value)}
            placeholder="Em hãy nghe giọng đọc và gõ đoạn chính tả tiếng Việt có dấu vào đây..."
          />

          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setDictationInput('');
                setDictationResult(null);
              }}
            >
              Viết lại từ đầu
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!dictationInput.trim()}
              onClick={handleCheckDictation}
            >
              <CheckCircle2 size={16} /> Chấm chính tả từng chữ
            </button>
          </div>

          {dictationResult && (
            <div style={{ marginTop: 18 }}>
              <div className={`feedback-banner ${dictationResult.accuracy >= 80 ? 'ok' : 'hint'}`} style={{ marginTop: 0, marginBottom: 12 }}>
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4 }}>
                  Độ chính xác: {dictationResult.accuracy}% ({dictationResult.correctWords}/{dictationResult.totalWords} tiếng đúng)
                </div>
                <div style={{ fontSize: 14 }}>{dictationResult.feedback}</div>
              </div>

              <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 6 }}>Đối chiếu từng tiếng với bài chuẩn:</div>
              <div className="diff-wrap">
                {dictationResult.diffs.map((d, i) => (
                  <span
                    key={i}
                    className={`diff-word ${d.correct ? 'ok' : 'bad'}`}
                    title={d.correct ? 'Đúng chính tả' : `Em viết: "${d.actual || '(thiếu)'}" · Đúng: "${d.expected}"`}
                  >
                    {d.expected}
                    {!d.correct && d.actual && (
                      <small style={{ marginLeft: 4, opacity: 0.78 }}>({d.actual})</small>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE 2: GÓC TẬP LÀM VĂN ==================== */}
      {mode === 'essay' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(260px, 0.9fr)', gap: 16 }}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                <PenTool size={17} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Khung Viết Đoạn / Bài Tập Làm Văn
              </h2>
              <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--brand-jade)' }}>
                {wordCount} tiếng
              </span>
            </div>

            <input
              type="text"
              value={essayTitle}
              onChange={(e) => setEssayTitle(e.target.value)}
              placeholder="Nhan đề đoạn văn / bài văn của em..."
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                fontSize: 15,
                fontWeight: 700,
                marginBottom: 10,
              }}
            />

            <textarea
              className="lined-textarea"
              style={{ minHeight: 220 }}
              value={essayBody}
              onChange={(e) => setEssayBody(e.target.value)}
              placeholder="Bắt đầu viết Mở bài, Thân bài và Kết bài theo dàn ý bên phải. Nhấn vào Kho từ hay để chèn thêm từ ngữ giàu hình ảnh nhé..."
            />

            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                disabled={!essayBody.trim()}
                onClick={() => void vietnameseSpeaker.speak(essayBody, { speed: 'normal' })}
              >
                <Volume2 size={14} /> Nghe đọc lại bài của em
              </button>

              <button
                type="button"
                className="btn btn-primary"
                disabled={wordCount < 5}
                onClick={handleSaveEssayClick}
              >
                <Save size={15} /> Lưu vào Sổ Tập Làm Văn (+2 sao)
              </button>
            </div>

            {essaySavedToast && (
              <div className="feedback-banner ok" style={{ marginTop: 10, fontWeight: 700 }}>
                {essaySavedToast}
              </div>
            )}

            {savedEssays.length > 0 && (
              <div style={{ marginTop: 22, borderTop: '1px solid var(--border-soft)', paddingTop: 16 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 15.5, fontWeight: 800 }}>
                  Sổ Tay Tập Làm Văn đã lưu ({savedEssays.length} bài)
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {savedEssays.slice(0, 5).map((es) => (
                    <div
                      key={es.id}
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        background: 'var(--bg-paper)',
                        border: '1px solid var(--border-soft)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: 14.5 }}>{es.title}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                            Lớp {es.grade} · {es.wordCount} tiếng
                          </span>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ width: 28, height: 28 }}
                            onClick={() => onDeleteEssay(es.id)}
                            title="Xoá bài viết"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)', whiteSpace: 'pre-wrap' }}>
                        {es.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Guide Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--brand-primary)', fontWeight: 800, fontSize: 13, marginBottom: 4 }}>
                <Sparkles size={15} /> Dàn ý 3 phần gợi ý
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 800 }}>{matchingGuide.title}</h3>
              <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                <strong>Đề bài:</strong> {matchingGuide.samplePrompt}
              </p>

              <div style={{ fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>
                  <strong style={{ color: 'var(--brand-primary)' }}>1. Mở bài:</strong>
                  <ul style={{ margin: '3px 0 0', paddingLeft: 18 }}>
                    {matchingGuide.openingTips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong style={{ color: 'var(--brand-jade)' }}>2. Thân bài:</strong>
                  <ul style={{ margin: '3px 0 0', paddingLeft: 18 }}>
                    {matchingGuide.bodyTips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong style={{ color: 'var(--brand-sky)' }}>3. Kết bài:</strong>
                  <ul style={{ margin: '3px 0 0', paddingLeft: 18 }}>
                    {matchingGuide.closingTips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="card">
              <h4 style={{ margin: '0 0 8px', fontSize: 14.5, fontWeight: 800 }}>
                Kho từ ngữ hay (Nhấn để chèn vào bài)
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {matchingGuide.wordBank.map((w) => (
                  <button
                    key={w}
                    type="button"
                    className="word-chip-btn"
                    style={{ fontSize: 13, padding: '5px 10px' }}
                    onClick={() => setEssayBody((prev) => (prev ? `${prev} ${w}` : w))}
                  >
                    + {w}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ width: '100%', marginTop: 12 }}
                onClick={() => setShowSample((s) => !s)}
              >
                <BookOpen size={14} /> {showSample ? 'Ẩn đoạn văn tham khảo' : 'Xem đoạn văn tham khảo'}
              </button>

              {showSample && (
                <div
                  style={{
                    marginTop: 10,
                    padding: 12,
                    borderRadius: 10,
                    background: '#fffcf5',
                    border: '1px solid var(--border-soft)',
                    fontSize: 13.5,
                    lineHeight: 1.7,
                  }}
                >
                  {matchingGuide.sampleParagraph}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
