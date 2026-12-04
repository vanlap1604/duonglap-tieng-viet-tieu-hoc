import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { checkVietnameseAnswer } from '../engine/questionGenerator';
import { playCelebrationSound, playCorrectSound, playTapSound, playWrongSound } from '../engine/sound';
import { vietnameseSpeaker } from '../engine/speech';
import type { ExerciseQuestion, Grade, MistakeRecord } from '../types/vietnamese';

export interface PracticeOutcome {
  mode: 'lesson' | 'exam' | 'review';
  grade: Grade;
  title: string;
  lessonId?: string;
  total: number;
  correct: number;
  starsEarned: number;
  durationSec: number;
  mistakes: MistakeRecord[];
}

interface PracticeViewProps {
  mode: 'lesson' | 'exam' | 'review';
  grade: Grade;
  title: string;
  lessonId?: string;
  questions: ExerciseQuestion[];
  soundEnabled: boolean;
  onExit: () => void;
  onComplete: (outcome: PracticeOutcome) => void;
  onRestart: () => void;
}

const CATEGORY_LABELS: Record<ExerciseQuestion['category'], string> = {
  'hoc-van': 'Học vần & Đánh vần',
  'chinh-ta': 'Chính tả',
  'doc-hieu': 'Đọc hiểu',
  'luyen-tu-cau': 'Luyện từ & Câu',
  'sap-xep-cau': 'Ghép câu hoàn chỉnh',
  'tu-vung': 'Từ vựng',
};

export function PracticeView({
  mode,
  grade,
  title,
  lessonId,
  questions,
  soundEnabled,
  onExit,
  onComplete,
  onRestart,
}: PracticeViewProps) {
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState('');
  const [typedAnswer, setTypedAnswer] = useState('');
  const [orderedIndices, setOrderedIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState<null | { correct: boolean; userAnswer: string }>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [finished, setFinished] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [remainingSec, setRemainingSec] = useState(mode === 'exam' ? 15 * 60 : 0);

  const current = questions[index];

  useEffect(() => {
    setIndex(0);
    setSelectedChoice('');
    setTypedAnswer('');
    setOrderedIndices([]);
    setShowHint(false);
    setSubmitted(null);
    setCorrectCount(0);
    setMistakes([]);
    setFinished(false);
    setRemainingSec(mode === 'exam' ? 15 * 60 : 0);
  }, [questions, mode]);

  useEffect(() => {
    if (mode !== 'exam' || finished) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, finished]);

  useEffect(() => {
    return () => vietnameseSpeaker.stop();
  }, []);

  if (!current && !finished) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 36 }}>
        <h3>Không có câu hỏi nào trong phiên này</h3>
        <button type="button" className="btn btn-primary" onClick={onExit}>
          Quay lại
        </button>
      </div>
    );
  }

  const getCurrentAnswer = (): string => {
    if (!current) return '';
    if (current.kind === 'mcq') return selectedChoice;
    if (current.kind === 'fill') return typedAnswer;
    const chips = current.wordChips ?? [];
    return orderedIndices.map((i) => chips[i]).join(' ');
  };

  const handleSubmit = () => {
    if (!current || submitted) return;
    const userAns = getCurrentAnswer().trim();
    if (!userAns) return;

    const isOk = checkVietnameseAnswer(current, userAns);
    setSubmitted({ correct: isOk, userAnswer: userAns });

    if (isOk) {
      playCorrectSound(soundEnabled);
      setCorrectCount((c) => c + 1);
    } else {
      playWrongSound(soundEnabled);
      setMistakes((prev) => [
        ...prev,
        {
          id: `m_${Date.now()}_${index}`,
          lessonId: current.lessonId,
          lessonTitle: title,
          grade: current.grade,
          category: current.category,
          prompt: current.prompt,
          userAnswer: userAns,
          correctAnswer: current.answer,
          explanation: current.explanation,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  };

  const handleNext = () => {
    vietnameseSpeaker.stop();
    if (index + 1 >= questions.length) {
      const durationSec = Math.max(10, Math.round((Date.now() - startedAt) / 1000));
      const ratio = correctCount / Math.max(1, questions.length);
      const starsEarned = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;
      setFinished(true);
      playCelebrationSound(soundEnabled);
      onComplete({
        mode,
        grade,
        title,
        lessonId,
        total: questions.length,
        correct: correctCount,
        starsEarned,
        durationSec,
        mistakes,
      });
      return;
    }

    setIndex((i) => i + 1);
    setSelectedChoice('');
    setTypedAnswer('');
    setOrderedIndices([]);
    setShowHint(false);
    setSubmitted(null);
  };

  const toggleChip = (chipIdx: number) => {
    if (submitted) return;
    playTapSound(soundEnabled);
    setOrderedIndices((prev) => (prev.includes(chipIdx) ? prev.filter((x) => x !== chipIdx) : [...prev, chipIdx]));
  };

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  if (finished) {
    const pct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;

    return (
      <div className="paper-card" style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', gap: 6, marginBottom: 10 }}>
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              size={38}
              fill={n <= stars ? '#E0A116' : 'none'}
              color={n <= stars ? '#E0A116' : '#D5C7B6'}
            />
          ))}
        </div>

        <h1 style={{ margin: '4px 0 6px', fontSize: 25, fontWeight: 800 }}>
          {pct >= 90 ? 'Xuất sắc quá em ơi!' : pct >= 70 ? 'Làm bài rất tốt!' : 'Cố gắng thêm chút nữa nhé!'}
        </h1>
        <p style={{ margin: '0 0 18px', fontSize: 15, color: 'var(--ink-secondary)' }}>
          {title} — Em trả lời đúng <strong>{correctCount}/{questions.length}</strong> câu ({pct}%), nhận{' '}
          <strong>+{stars} sao thưởng</strong>!
        </p>

        {mistakes.length > 0 && (
          <div style={{ textAlign: 'left', margin: '18px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>Xem lại các câu cần rút kinh nghiệm:</h3>
            {mistakes.map((m) => (
              <div
                key={m.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'var(--danger-soft)',
                  border: '1px solid #f2c0c0',
                  fontSize: 13.5,
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: 4 }}>{m.prompt}</div>
                <div>
                  Em chọn: <span style={{ color: 'var(--danger)', fontWeight: 700 }}>{m.userAnswer}</span> · Đáp án đúng:{' '}
                  <span style={{ color: 'var(--brand-jade)', fontWeight: 800 }}>{m.correctAnswer}</span>
                </div>
                <div style={{ color: 'var(--ink-secondary)', marginTop: 4 }}>{m.explanation}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
          <button type="button" className="btn btn-outline" onClick={onExit}>
            <ArrowLeft size={16} /> Về trang học
          </button>
          <button type="button" className="btn btn-primary" onClick={onRestart}>
            <RotateCcw size={16} /> Luyện bộ câu hỏi mới
          </button>
        </div>
      </div>
    );
  }

  const pctProgress = Math.round(((index + (submitted ? 1 : 0)) / Math.max(1, questions.length)) * 100);
  const canSubmit = getCurrentAnswer().trim().length > 0;

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="lesson-topbar">
        <button type="button" className="btn btn-soft btn-sm" onClick={onExit}>
          <ArrowLeft size={15} /> Thoát bài làm
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {mode === 'exam' && (
            <span
              className="stat-pill"
              style={{
                background: remainingSec < 120 ? 'var(--danger-soft)' : 'var(--brand-sky-soft)',
                color: remainingSec < 120 ? 'var(--danger)' : 'var(--brand-sky)',
              }}
            >
              <Clock size={14} /> {formatTimer(remainingSec)}
            </span>
          )}
          <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--ink-secondary)' }}>
            Câu {index + 1} / {questions.length}
          </span>
        </div>
      </div>

      <div className="progress-track" style={{ marginBottom: 16 }}>
        <div className="progress-fill" style={{ width: `${pctProgress}%` }} />
      </div>

      <div className="paper-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
          <span className="lesson-num">{CATEGORY_LABELS[current.category]}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => void vietnameseSpeaker.speak(current.audioText || current.prompt, { speed: 'normal' })}
            >
              <Volume2 size={14} /> Đọc câu hỏi
            </button>
            {!submitted && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowHint((h) => !h)}>
                <Lightbulb size={14} /> Gợi ý Cú Mèo
              </button>
            )}
          </div>
        </div>

        {current.passage && (
          <div
            style={{
              background: '#fffcf5',
              border: '1px solid var(--border-soft)',
              borderRadius: 12,
              padding: '12px 14px',
              marginBottom: 14,
              fontSize: 14.5,
              color: 'var(--ink-secondary)',
            }}
          >
            {current.passage}
          </div>
        )}

        <h2 style={{ margin: '0 0 8px', fontSize: 19, fontWeight: 800, lineHeight: 1.4 }}>{current.prompt}</h2>

        {showHint && !submitted && (
          <div className="feedback-banner hint" style={{ marginTop: 10, fontSize: 14 }}>
            <strong>Gợi ý từ Cô Cú Mèo:</strong> {current.hint}
          </div>
        )}

        {/* MCQ */}
        {current.kind === 'mcq' && current.choices && (
          <div className="choice-grid">
            {current.choices.map((ch, i) => {
              const letter = ['A', 'B', 'C', 'D'][i] ?? String(i + 1);
              let cls = 'choice-btn';
              if (submitted) {
                if (ch === current.answer) cls += ' correct';
                else if (ch === selectedChoice) cls += ' wrong';
              } else if (ch === selectedChoice) {
                cls += ' selected';
              }
              return (
                <button
                  key={ch}
                  type="button"
                  className={cls}
                  disabled={Boolean(submitted)}
                  onClick={() => {
                    playTapSound(soundEnabled);
                    setSelectedChoice(ch);
                  }}
                >
                  <span className="choice-letter">{letter}</span>
                  <span>{ch}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* FILL IN THE BLANK */}
        {current.kind === 'fill' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            style={{ marginTop: 14 }}
          >
            <input
              type="text"
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              disabled={Boolean(submitted)}
              placeholder="Gõ câu trả lời tiếng Việt có dấu của em vào đây..."
              autoFocus
              style={{
                width: '100%',
                padding: '13px 16px',
                borderRadius: 12,
                border: '1.5px solid var(--border-strong)',
                fontSize: 16,
                fontWeight: 700,
                background: '#fff',
              }}
            />
          </form>
        )}

        {/* SENTENCE ORDER BUILDER */}
        {current.kind === 'order' && current.wordChips && (
          <div>
            <div className="sentence-tray" aria-label="Câu em đang ghép">
              {orderedIndices.length === 0 ? (
                <span style={{ color: 'var(--ink-muted)', fontSize: 14 }}>
                  Chạm các thẻ từ bên dưới để ghép thành câu hoàn chỉnh...
                </span>
              ) : (
                orderedIndices.map((chipIdx) => (
                  <button
                    key={`placed-${chipIdx}`}
                    type="button"
                    className="sentence-chip placed"
                    disabled={Boolean(submitted)}
                    onClick={() => toggleChip(chipIdx)}
                  >
                    {current.wordChips![chipIdx]}
                  </button>
                ))
              )}
            </div>

            <div className="chip-pool">
              {current.wordChips.map((w, chipIdx) => {
                const used = orderedIndices.includes(chipIdx);
                return (
                  <button
                    key={`pool-${chipIdx}`}
                    type="button"
                    className="sentence-chip"
                    style={{ opacity: used ? 0.32 : 1 }}
                    disabled={used || Boolean(submitted)}
                    onClick={() => toggleChip(chipIdx)}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Feedback */}
        {submitted && (
          <div className={`feedback-banner ${submitted.correct ? 'ok' : 'err'}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15.5, marginBottom: 4 }}>
              {submitted.correct ? (
                <>
                  <CheckCircle2 size={18} /> Chính xác! Giỏi lắm em ơi!
                </>
              ) : (
                <>
                  <XCircle size={18} /> Chưa chính xác — Đáp án đúng là: “{current.answer}”
                </>
              )}
            </div>
            <div style={{ fontSize: 14 }}>{current.explanation}</div>
          </div>
        )}

        {/* Action Footer */}
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          {!submitted ? (
            <button type="button" className="btn btn-primary" disabled={!canSubmit} onClick={handleSubmit}>
              Kiểm tra đáp án
            </button>
          ) : (
            <button type="button" className="btn btn-jade" onClick={handleNext}>
              {index + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp theo'} <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
