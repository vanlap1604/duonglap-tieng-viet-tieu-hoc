import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Edit3,
  Lightbulb,
  PenTool,
  PlayCircle,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getAdjacentLessons } from '../data/curriculum';
import { buildLessonStudyPack } from '../engine/lessonContent';
import { pronounceVietnameseSymbol, vietnameseSpeaker } from '../engine/speech';
import type { LessonItem, LessonProgress } from '../types/vietnamese';

interface LessonPlayerViewProps {
  lesson: LessonItem;
  progress?: LessonProgress;
  speechRate: 'slow' | 'normal';
  customReadingText?: string;
  onSaveCustomReading: (lessonId: string, text: string | null) => void;
  onChangeSpeechRate: (rate: 'slow' | 'normal') => void;
  onBack: () => void;
  onSelectLesson: (lesson: LessonItem) => void;
  onMarkRead: (lesson: LessonItem) => void;
  onStartPractice: (lesson: LessonItem) => void;
  onJumpToWriting: (lesson: LessonItem, mode: 'dictation' | 'essay') => void;
  onOpenHandwritingA4: (lesson: LessonItem) => void;
}

function extractSpokenWordFromBreakdown(item: string): string {
  // e.g. "b - a - ba - huyền - bà" -> "bà"; "s - ư - sư / t - ư - tư - hỏi - tử" -> "sư tử"
  return item
    .split('/')
    .map((part) => {
      const pieces = part
        .split(/\s*-\s*/)
        .map((p) => p.trim())
        .filter(Boolean);
      return pieces[pieces.length - 1] ?? part.trim();
    })
    .join(' ');
}

export function LessonPlayerView({
  lesson,
  progress,
  speechRate,
  customReadingText,
  onSaveCustomReading,
  onChangeSpeechRate,
  onBack,
  onSelectLesson,
  onMarkRead,
  onStartPractice,
  onJumpToWriting,
  onOpenHandwritingA4,
}: LessonPlayerViewProps) {
  const [innerTab, setInnerTab] = useState<'reading' | 'knowledge' | 'activities'>('reading');
  const [speakingStatus, setSpeakingStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const [voiceLabel, setVoiceLabel] = useState('');
  const [speechError, setSpeechError] = useState('');
  const [editingReading, setEditingReading] = useState(false);
  const [draftReading, setDraftReading] = useState('');

  const pack = useMemo(() => buildLessonStudyPack(lesson, customReadingText), [lesson, customReadingText]);
  const { prev, next } = useMemo(() => getAdjacentLessons(lesson.id), [lesson.id]);

  useEffect(() => {
    vietnameseSpeaker.stop();
    setSpeakingStatus('idle');
    setSpeechError('');
    setInnerTab('reading');
    setEditingReading(false);
    return () => {
      vietnameseSpeaker.stop();
    };
  }, [lesson.id]);

  const speakText = (text: string, overrideSpeed?: 'slow' | 'normal') => {
    setSpeechError('');
    void vietnameseSpeaker.speak(text, {
      speed: overrideSpeed ?? speechRate,
      onLoading: () => setSpeakingStatus('loading'),
      onStart: (label) => {
        setVoiceLabel(label);
        setSpeakingStatus('playing');
      },
      onEnd: () => setSpeakingStatus('idle'),
      onError: (msg) => {
        setSpeakingStatus('idle');
        setSpeechError(msg);
      },
    });
  };

  const stopSpeech = () => {
    vietnameseSpeaker.stop();
    setSpeakingStatus('idle');
  };

  const openEditor = () => {
    setDraftReading(pack.readingPassage);
    setEditingReading(true);
  };

  const handleSaveDraft = () => {
    const clean = draftReading.trim();
    onSaveCustomReading(lesson.id, clean || null);
    setEditingReading(false);
  };

  const handleRestoreDefault = () => {
    onSaveCustomReading(lesson.id, null);
    setEditingReading(false);
  };

  return (
    <div>
      {/* Top Bar */}
      <div className="lesson-topbar">
        <button type="button" className="btn btn-soft btn-sm" onClick={onBack}>
          <ArrowLeft size={15} /> Quay lại danh mục
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {prev && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onSelectLesson(prev)}>
              <ArrowLeft size={14} /> {prev.lessonNumber}
            </button>
          )}
          {next && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onSelectLesson(next)}>
              {next.lessonNumber} <ArrowRight size={14} />
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            id="btn-lesson-practice"
            onClick={() => onStartPractice(lesson)}
          >
            <PlayCircle size={15} /> Luyện tập bài này
          </button>
        </div>
      </div>

      {/* Lesson Header Card */}
      <div className="paper-card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--brand-primary)', marginBottom: 4 }}>
              Lớp {lesson.grade} · Tập {lesson.semester} · {pack.chapterTitle}
              {lesson.week ? ` · Tuần ${lesson.week}` : ''}
              {lesson.page ? ` · Trang ${lesson.page} SGK` : ''}
            </div>
            <h1 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 800 }}>
              {lesson.lessonNumber}: {lesson.title}
            </h1>
            <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--ink-secondary)', fontSize: 14 }}>
              {pack.objectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {speakingStatus === 'playing' || speakingStatus === 'loading' ? (
                <button type="button" className="btn btn-danger btn-sm" onClick={stopSpeech}>
                  <Square size={14} /> {speakingStatus === 'loading' ? 'Đang tải giọng...' : 'Dừng đọc'}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-jade btn-sm"
                  id="btn-speak-lesson"
                  onClick={() => speakText(pack.readingAudioScript)}
                >
                  <Volume2 size={15} /> Nghe đọc mẫu
                </button>
              )}

              <button
                type="button"
                className="btn btn-soft btn-sm"
                onClick={() => onChangeSpeechRate(speechRate === 'normal' ? 'slow' : 'normal')}
                title="Chuyển tốc độ đọc chậm / vừa"
              >
                Tốc độ: {speechRate === 'slow' ? 'Chậm (Tập đọc)' : 'Vừa phải'}
              </button>
            </div>
            {voiceLabel && speakingStatus === 'playing' && (
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-jade)' }}>Đang phát: {voiceLabel}</span>
            )}
          </div>
        </div>

        {speechError && (
          <div className="feedback-banner hint" style={{ marginTop: 12, fontSize: 13.5 }}>
            {speechError}
          </div>
        )}
      </div>

      {/* Inner Tabs */}
      <div className="lesson-tabs">
        <button
          type="button"
          className={`btn btn-sm ${innerTab === 'reading' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setInnerTab('reading')}
        >
          <BookOpen size={15} /> 1. Bài đọc & Từ vựng
        </button>
        <button
          type="button"
          className={`btn btn-sm ${innerTab === 'knowledge' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setInnerTab('knowledge')}
        >
          <Lightbulb size={15} /> 2. Kiến thức Chính tả & Ngữ pháp
        </button>
        <button
          type="button"
          className={`btn btn-sm ${innerTab === 'activities' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setInnerTab('activities')}
        >
          <PenTool size={15} /> 3. Chính tả, Làm văn & In phiếu Ô li A4
        </button>
      </div>

      {/* TAB 1: Reading & Phonics */}
      {innerTab === 'reading' && (
        <div className="card">
          {pack.phonicsCards.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 800 }}>
                Bảng Đánh Vần & Tiếng Ứng Dụng (Chạm vào từng từ để nghe phát âm chậm, rõ)
              </h2>
              <div className="phonics-grid">
                {pack.phonicsCards.map((pc, i) => (
                  <div key={i} className="phonics-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="phonics-symbol">{pc.symbol}</span>
                      <button
                        type="button"
                        className="icon-btn"
                        title={`Nghe đọc ${pc.symbol}`}
                        onClick={() =>
                          speakText(
                            `${pronounceVietnameseSymbol(pc.symbol)}. || ${pc.examples.map((w) => `${w}.`).join(' || ')}`,
                            'slow',
                          )
                        }
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>{pc.readGuide}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {pc.examples.map((w) => (
                        <button
                          key={w}
                          type="button"
                          className="word-chip-btn"
                          onClick={() => speakText(w, 'slow')}
                        >
                          <Volume2 size={13} color="var(--brand-primary)" />
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pack.spellingBreakdown && pack.spellingBreakdown.length > 0 && (
            <div
              style={{
                marginBottom: 18,
                padding: '12px 16px',
                borderRadius: 14,
                background: 'var(--bg-paper)',
                border: '1px solid var(--border-soft)',
              }}
            >
              <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--brand-primary)', marginBottom: 8 }}>
                Luyện đánh vần từng tiếng (Chạm để nghe đọc chậm):
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {pack.spellingBreakdown.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="word-chip-btn"
                    onClick={() => speakText(extractSpokenWordFromBreakdown(item), 'slow')}
                  >
                    <Volume2 size={13} color="var(--brand-jade)" />
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                Bài đọc: {pack.readingTitle}
              </h2>
              <span className="genre-badge">{pack.genre}</span>
              {pack.isCustomReading && (
                <span
                  className="genre-badge"
                  style={{
                    background: 'var(--brand-gold-soft)',
                    color: '#8b5604',
                    borderColor: 'rgba(139, 86, 4, 0.2)',
                  }}
                >
                  Đã chỉnh theo sách giấy
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                id="btn-edit-reading"
                onClick={() => (editingReading ? setEditingReading(false) : openEditor())}
              >
                <Edit3 size={14} /> {editingReading ? 'Đóng chỉnh sửa' : 'Sửa / Dán từ sách giấy'}
              </button>
            </div>
          </div>

          {editingReading && (
            <div
              style={{
                marginBottom: 14,
                padding: 16,
                borderRadius: 14,
                background: 'var(--bg-paper)',
                border: '1.5px solid var(--border-strong)',
              }}
            >
              <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 8 }}>
                Phụ huynh / Giáo viên có thể dán nguyên văn bài đọc hoặc bài thơ từ sách giáo khoa giấy vào đây. Giọng
                đọc Cô Hoài My sẽ đọc đúng đoạn văn này và lưu tự động trên máy:
              </div>
              <textarea
                id="custom-reading-textarea"
                rows={6}
                value={draftReading}
                onChange={(e) => setDraftReading(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: '1px solid var(--border-strong)',
                  background: '#fff',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 15.5,
                  lineHeight: 1.7,
                  color: 'var(--ink-primary)',
                  resize: 'vertical',
                }}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                <button type="button" className="btn btn-primary btn-sm" id="btn-save-custom-reading" onClick={handleSaveDraft}>
                  <Save size={14} /> Lưu bài đọc
                </button>
                <button
                  type="button"
                  className="btn btn-jade btn-sm"
                  onClick={() => draftReading.trim() && speakText(draftReading.trim())}
                >
                  <Volume2 size={14} /> Nghe thử đoạn này
                </button>
                {pack.isCustomReading && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    id="btn-restore-default-reading"
                    onClick={handleRestoreDefault}
                  >
                    <RotateCcw size={14} /> Khôi phục mặc định
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="reading-passage" id="lesson-reading-passage">
            {pack.readingPassage}
          </div>

          {/* Vocabulary */}
          <div style={{ marginTop: 20 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 800 }}>Giải nghĩa từ ngữ quan trọng</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
              {pack.vocabList.map((v, i) => (
                <div
                  key={i}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: 'var(--bg-paper)',
                    border: '1px solid var(--border-soft)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ color: 'var(--brand-primary)', fontSize: 15 }}>{v.word}</strong>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 28, height: 28 }}
                      onClick={() => speakText(`${v.word}. || ${v.meaning}`)}
                      title="Nghe giải nghĩa"
                    >
                      <Volume2 size={13} />
                    </button>
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>{v.meaning}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Discussion prompts */}
          <div style={{ marginTop: 20, padding: 16, borderRadius: 14, background: 'var(--brand-sky-soft)' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 800, color: 'var(--brand-sky)' }}>
              Câu hỏi tìm hiểu bài & Nói – Nghe
            </h3>
            <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14.5, color: 'var(--ink-primary)' }}>
              {pack.discussionQuestions.map((q, idx) => (
                <li key={idx} style={{ marginBottom: 4 }}>
                  {q}
                </li>
              ))}
            </ol>
          </div>

          {/* Mark Read Footer */}
          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn ${progress?.readCompleted ? 'btn-soft' : 'btn-jade'}`}
              onClick={() => onMarkRead(lesson)}
              disabled={progress?.readCompleted}
            >
              <CheckCircle2 size={16} />
              {progress?.readCompleted ? 'Đã hoàn thành đọc bài này' : 'Đánh dấu đã đọc xong (+1 sao)'}
            </button>

            <button type="button" className="btn btn-primary" onClick={() => onStartPractice(lesson)}>
              <PlayCircle size={16} /> Làm 8 câu luyện tập bài này
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Knowledge Rules */}
      {innerTab === 'knowledge' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {pack.knowledgeRules.map((rule, idx) => (
            <div key={idx} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <span className="lesson-num" style={{ marginBottom: 6, display: 'inline-block' }}>
                    {rule.badge}
                  </span>
                  <h2 style={{ margin: '4px 0 8px', fontSize: 18, fontWeight: 800 }}>{rule.title}</h2>
                </div>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => speakText(`${rule.title}. || ${rule.summary}`)}
                >
                  <Volume2 size={14} /> Nghe giảng
                </button>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: 15, color: 'var(--ink-primary)' }}>{rule.summary}</p>
              <div
                style={{
                  background: 'var(--bg-paper)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: 12,
                  padding: '10px 14px',
                  fontSize: 14,
                }}
              >
                <strong>Ví dụ minh hoạ:</strong> {rule.examples.join(' · ')}
              </div>
            </div>
          ))}

          <div className="feedback-banner hint" style={{ marginTop: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 4 }}>
              <Sparkles size={16} /> Lời khuyên của Cô Cú Mèo
            </div>
            <div style={{ fontSize: 14.5 }}>{pack.owlTip}</div>
          </div>
        </div>
      )}

      {/* TAB 3: Hands-on Dictation, Essay & Printable A4 Ô Li Handwriting */}
      {innerTab === 'activities' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="lesson-num" style={{ alignSelf: 'flex-start' }}>
              In Giấy A4 Viết Tay Thực Tế
            </span>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
              Phiếu Tập viết Ô li 4 dòng: “{pack.handwritingTargets.join(', ')}”
            </h3>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)', flex: 1 }}>
              Xuất trang vở ô li 4 dòng chuẩn Tiểu học có chữ mẫu in mờ để bố mẹ in ra giấy A4 cho bé cầm bút viết tay thực tế!
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenHandwritingA4(lesson)}
            >
              <Printer size={15} /> Mở Phiếu Tập Viết Ô Li A4
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="lesson-num" style={{ alignSelf: 'flex-start', background: 'var(--brand-jade-soft)', color: 'var(--brand-jade)' }}>
              Chính Tả Nghe – Viết
            </span>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{pack.dictationTitle}</h3>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)', flex: 1 }}>
              Nghe giọng nữ miền Bắc đọc chậm từng câu rồi gõ lại đoạn văn — phần mềm tự động chấm điểm và chỉ rõ từng lỗi chính tả!
            </p>
            <button
              type="button"
              className="btn btn-jade"
              onClick={() => onJumpToWriting(lesson, 'dictation')}
            >
              <Volume2 size={15} /> Bắt đầu Nghe – Viết
            </button>
          </div>

          {pack.essayGuide && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="lesson-num" style={{ alignSelf: 'flex-start', background: 'var(--brand-gold-soft)', color: '#8b5604' }}>
                Góc Tập Làm Văn (Lớp {lesson.grade})
              </span>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
                {lesson.writingFocus || pack.essayGuide.title}
              </h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)', flex: 1 }}>
                Có sẵn dàn ý 3 phần (Mở bài – Thân bài – Kết bài), kho từ ngữ hay và đoạn văn tham khảo để em tự viết và lưu vào sổ tay!
              </p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onJumpToWriting(lesson, 'essay')}
              >
                <BookOpen size={15} /> Mở Góc Tập Làm Văn
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
