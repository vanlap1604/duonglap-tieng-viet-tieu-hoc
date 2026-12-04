import {
  BookOpen,
  CheckCircle2,
  Eraser,
  PenTool,
  Save,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getLessonsByGrade } from '../data/curriculum';
import { ESSAY_GUIDES } from '../data/spellingRules';
import { buildLessonStudyPack } from '../engine/lessonContent';
import { gradeDictation, type DictationGradeResult } from '../engine/questionGenerator';
import { playCelebrationSound, playCorrectSound } from '../engine/sound';
import { vietnameseSpeaker } from '../engine/speech';
import type { EssayEntry, Grade, LessonItem } from '../types/vietnamese';

export type WritingMode = 'handwriting' | 'dictation' | 'essay';

interface WritingStudioViewProps {
  grade: Grade;
  initialMode?: WritingMode;
  initialLesson?: LessonItem;
  soundEnabled: boolean;
  savedEssays: EssayEntry[];
  onCompleteHandwriting: () => void;
  onCompleteDictation: (lesson: LessonItem, accuracy: number) => void;
  onSaveEssay: (entry: EssayEntry) => void;
  onDeleteEssay: (id: string) => void;
}

const LOWER_LETTERS = ['a', 'ă', 'â', 'b', 'c', 'd', 'đ', 'e', 'ê', 'g', 'h', 'i', 'k', 'l', 'm', 'n', 'o', 'ô', 'ơ', 'p', 'q', 'r', 's', 't', 'u', 'ư', 'v', 'x', 'y'];
const UPPER_LETTERS = ['A', 'Ă', 'Â', 'B', 'C', 'D', 'Đ', 'E', 'Ê', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O', 'Ô', 'Ơ', 'P', 'Q', 'R', 'S', 'T', 'U', 'Ư', 'V', 'X', 'Y'];

export function WritingStudioView({
  grade,
  initialMode = 'handwriting',
  initialLesson,
  soundEnabled,
  savedEssays,
  onCompleteHandwriting,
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

  // ---------- MODE 1: HANDWRITING CANVAS ----------
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [targetChar, setTargetChar] = useState<string>(activeLesson?.writingChar || (activeGrade === 1 ? 'a' : 'A'));
  const [penColor, setPenColor] = useState('#3b2c85'); // Mực tím học sinh tiểu học!
  const [penWidth, setPenWidth] = useState(6);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [handwritingSavedMsg, setHandwritingSavedMsg] = useState('');

  useEffect(() => {
    if (activeLesson?.writingChar) {
      setTargetChar(activeLesson.writingChar);
    }
  }, [activeLesson?.id, activeLesson?.writingChar]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
    setHandwritingSavedMsg('');
  };

  const getCanvasPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPos(e);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingRef.current = true;
    setHasDrawn(true);
    setHandwritingSavedMsg('');
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onPointerUp = () => {
    isDrawingRef.current = false;
  };

  // ---------- MODE 2: DICTATION ----------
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

  // ---------- MODE 3: ESSAY STUDIO ----------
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
      {/* Header & Mode Switcher */}
      <div className="paper-card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <div className="hero-kicker">Xưởng Rèn Chữ & Luyện Viết Tiếng Việt</div>
            <h1 style={{ margin: 0, fontSize: 23, fontWeight: 900 }}>
              Tập Viết Ô Li · Chính Tả Nghe – Viết · Tập Làm Văn
            </h1>
          </div>

          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${mode === 'handwriting' ? 'active' : ''}`}
              onClick={() => setMode('handwriting')}
            >
              1. Bảng Tập Viết Ô Li
            </button>
            <button
              type="button"
              className={`seg-btn ${mode === 'dictation' ? 'active' : ''}`}
              onClick={() => setMode('dictation')}
            >
              2. Chính Tả Nghe – Viết
            </button>
            <button
              type="button"
              className={`seg-btn ${mode === 'essay' ? 'active' : ''}`}
              onClick={() => setMode('essay')}
            >
              3. Góc Tập Làm Văn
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

      {/* ==================== MODE 1: HANDWRITING Ô LI ==================== */}
      {mode === 'handwriting' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                Bảng Vở Ô Li 4 Dòng — Tập tô mẫu: <span style={{ color: 'var(--brand-primary)' }}>{targetChar}</span>
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                Giữ chuột hoặc chạm ngón tay để tô theo nét chữ mờ đúng độ cao các dòng kẻ ô li nhé!
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => void vietnameseSpeaker.speak(`Chữ ${targetChar}`, { speed: 'slow' })}
              >
                <Volume2 size={14} /> Nghe phát âm
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={clearCanvas}>
                <Eraser size={14} /> Xoá bảng
              </button>
              <button
                type="button"
                className="btn btn-jade btn-sm"
                disabled={!hasDrawn}
                onClick={() => {
                  onCompleteHandwriting();
                  playCorrectSound(soundEnabled);
                  setHandwritingSavedMsg(`Tuyệt vời! Bé vừa hoàn thành luyện viết chữ "${targetChar}" (+1 sao thưởng)!`);
                }}
              >
                <CheckCircle2 size={14} /> Hoàn thành nét viết (+1 sao)
              </button>
            </div>
          </div>

          {/* Pen Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-secondary)' }}>Màu mực:</span>
              {[
                { label: 'Mực tím', hex: '#3b2c85' },
                { label: 'Xanh đậm', hex: '#14559c' },
                { label: 'Đỏ chấm nét', hex: '#c84b31' },
                { label: 'Đen chì', hex: '#241e1a' },
              ].map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.label}
                  onClick={() => setPenColor(c.hex)}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: c.hex,
                    border: penColor === c.hex ? '3px solid #e0a116' : '2px solid #fff',
                    boxShadow: '0 0 0 1px rgba(0,0,0,0.2)',
                  }}
                />
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-secondary)' }}>Cỡ nét:</span>
              {[4, 6, 9].map((w) => (
                <button
                  key={w}
                  type="button"
                  className={`btn btn-sm ${penWidth === w ? 'btn-primary' : 'btn-soft'}`}
                  onClick={() => setPenWidth(w)}
                >
                  {w === 4 ? 'Mảnh' : w === 6 ? 'Vừa' : 'Đậm'}
                </button>
              ))}
            </div>
          </div>

          {/* 4-Line Ô Li Canvas */}
          <div className="oli-board-wrap">
            <div className="oli-ghost-letter" aria-hidden="true">
              {targetChar}
            </div>
            <canvas
              ref={canvasRef}
              width={900}
              height={240}
              className="oli-canvas"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
            />
          </div>

          {handwritingSavedMsg && (
            <div className="feedback-banner ok" style={{ marginTop: 12, fontWeight: 700 }}>
              {handwritingSavedMsg}
            </div>
          )}

          {/* Quick character selector */}
          <div style={{ marginTop: 16 }}>
            {pack && pack.handwritingTargets.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6, color: 'var(--brand-primary)' }}>
                  Chữ / Từ mẫu của {activeLesson?.lessonNumber}:
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {pack.handwritingTargets.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`btn btn-sm ${targetChar === item ? 'btn-primary' : 'btn-outline'}`}
                      onClick={() => {
                        setTargetChar(item);
                        clearCanvas();
                      }}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6, color: 'var(--ink-secondary)' }}>
              29 Chữ cái Tiếng Việt ({activeGrade === 1 ? 'Chữ thường' : 'Chữ viết hoa'}):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {(activeGrade === 1 ? LOWER_LETTERS : UPPER_LETTERS).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    setTargetChar(ch);
                    clearCanvas();
                  }}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 9,
                    border: `1.5px solid ${targetChar === ch ? 'var(--brand-primary)' : 'var(--border-soft)'}`,
                    background: targetChar === ch ? 'var(--brand-primary)' : '#fff',
                    color: targetChar === ch ? '#fff' : 'var(--ink-primary)',
                    fontWeight: 800,
                    fontSize: 15,
                  }}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 2: CHÍNH TẢ NGHE - VIẾT ==================== */}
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
                {showDictationSource ? 'Ẩn văn bản mẫu' : 'Xem văn bản (Tập chép)'}
              </button>
            </div>
          </div>

          {showDictationSource && (
            <div className="reading-passage" style={{ marginBottom: 14, fontSize: 17 }}>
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
                <div style={{ fontWeight: 900, fontSize: 16, marginBottom: 4 }}>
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

      {/* ==================== MODE 3: GÓC TẬP LÀM VĂN ==================== */}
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
                fontWeight: 800,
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

            {/* Saved portfolio */}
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
