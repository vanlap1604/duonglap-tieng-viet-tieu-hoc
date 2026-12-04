import { Eye, EyeOff, FileText, PenTool, Printer, RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getChaptersByGrade, getGradeMeta, getLessonsByGrade } from '../data/curriculum';
import { buildLessonStudyPack } from '../engine/lessonContent';
import { generateGradeExam, generateLessonQuestions } from '../engine/questionGenerator';
import type { ExerciseQuestion, Grade, LessonItem } from '../types/vietnamese';

export type WorksheetMode = 'combined' | 'handwriting-a4';

interface WorksheetViewProps {
  initialGrade: Grade;
  initialMode?: WorksheetMode;
  initialLesson?: LessonItem;
  studentName: string;
  customReadings?: Record<string, string>;
}

const GRADE1_LETTERS = ['a', 'ă', 'â', 'b', 'c', 'd', 'đ', 'e', 'ê', 'g', 'h', 'i', 'k', 'l', 'm', 'n', 'o', 'ô', 'ơ', 'p', 'q', 'r', 's', 't', 'u', 'ư', 'v', 'x', 'y'];
const UPPER_LETTERS = ['A', 'Ă', 'Â', 'B', 'C', 'D', 'Đ', 'E', 'Ê', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O', 'Ô', 'Ơ', 'P', 'Q', 'R', 'S', 'T', 'U', 'Ư', 'V', 'X', 'Y'];

export function WorksheetView({
  initialGrade,
  initialMode = 'combined',
  initialLesson,
  studentName,
  customReadings,
}: WorksheetViewProps) {
  const [mode, setMode] = useState<WorksheetMode>(initialMode);
  const [grade, setGrade] = useState<Grade>(initialLesson?.grade ?? initialGrade);
  const [chapterId, setChapterId] = useState<string>(initialLesson?.chapterId ?? 'all');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(initialLesson?.id ?? '');
  const [showAnswers, setShowAnswers] = useState(false);
  const [regenKey, setRegenKey] = useState(0);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialLesson) {
      setGrade(initialLesson.grade);
      setChapterId(initialLesson.chapterId);
      setSelectedLessonId(initialLesson.id);
    }
  }, [initialLesson]);

  const chapters = useMemo(() => getChaptersByGrade(grade), [grade]);
  const gradeLessons = useMemo(() => getLessonsByGrade(grade), [grade]);
  const gradeMeta = getGradeMeta(grade);

  useEffect(() => {
    if (!gradeLessons.some((l) => l.id === selectedLessonId) && gradeLessons[0]) {
      setSelectedLessonId(gradeLessons[0].id);
    }
  }, [gradeLessons, selectedLessonId]);

  const activeLesson = useMemo(
    () => gradeLessons.find((l) => l.id === selectedLessonId) ?? gradeLessons[0],
    [gradeLessons, selectedLessonId],
  );
  const lessonPack = useMemo(
    () => (activeLesson ? buildLessonStudyPack(activeLesson, customReadings?.[activeLesson.id]) : undefined),
    [activeLesson, customReadings],
  );

  // Combined A4 worksheet (Reading + Exercises + 4-Line Ô Li Handwriting section)
  const { questions, writingPrompt, readingPassage, worksheetTitle, oliLines } = useMemo(() => {
    void regenKey;
    if (chapterId === 'all') {
      const qs = generateGradeExam(grade, 12);
      const firstLesson = activeLesson ?? chapters[0]?.lessons[0];
      const pack = firstLesson ? buildLessonStudyPack(firstLesson, customReadings?.[firstLesson.id]) : undefined;
      return {
        questions: qs,
        readingPassage: pack?.readingPassage ?? '',
        writingPrompt:
          grade === 1
            ? 'Bé dùng bút chì tô chữ mẫu in mờ rồi viết tiếp hết dòng vào khung ô li 4 dòng dưới đây:'
            : pack?.essayGuide?.samplePrompt ?? 'Viết đoạn văn ngắn (4 – 6 câu) vào dòng kẻ ô li dưới đây:',
        worksheetTitle: `PHIẾU BÀI TẬP & TẬP VIẾT TIẾNG VIỆT ${gradeMeta.label.toUpperCase()}`,
        oliLines:
          grade === 1
            ? (pack?.handwritingTargets ?? ['a', 'b', 'ba', 'bà']).slice(0, 4)
            : [pack?.lesson.writingChar || 'A', ...(pack?.handwritingTargets.slice(1, 3) ?? ['Chăm ngoan']), ''],
      };
    }

    const ch = chapters.find((c) => c.id === chapterId) ?? chapters[0];
    const picked: ExerciseQuestion[] = [];
    const seen = new Set<string>();
    const seenAns = new Set<string>();
    for (const l of ch.lessons) {
      if (picked.length >= 12) break;
      for (const q of generateLessonQuestions(l, 6)) {
        if (picked.length >= 12) break;
        const ansKey = `${q.category}:${q.answer.toLowerCase()}`;
        if (seen.has(q.prompt) || seenAns.has(ansKey)) continue;
        seen.add(q.prompt);
        seenAns.add(ansKey);
        picked.push(q);
      }
    }
    const first = ch.lessons[0];
    const pack = first ? buildLessonStudyPack(first, customReadings?.[first.id]) : undefined;
    return {
      questions: picked,
      readingPassage: pack?.readingPassage ?? '',
      writingPrompt:
        grade === 1
          ? `Bé tập tô và viết bằng tay các chữ/từ của chủ điểm "${ch.title}" vào dòng kẻ ô li:`
          : `Tập chép câu chủ điểm hoặc viết đoạn ngắn gắn với "${ch.title}" vào dòng kẻ ô li:`,
      worksheetTitle: `PHIẾU LUYỆN TẬP ${gradeMeta.label.toUpperCase()} — ${ch.title.toUpperCase()}`,
      oliLines:
        grade === 1
          ? (pack?.handwritingTargets ?? ['a', 'b', 'cá', 'nhà']).slice(0, 4)
          : [pack?.lesson.writingChar || 'A', ch.lessons[0]?.title.split(' ').slice(0, 3).join(' ') || 'Học tốt', '', ''],
    };
  }, [grade, chapterId, chapters, gradeMeta.label, regenKey, activeLesson, customReadings]);

  // Dedicated Full-Page A4 4-line Ô Li Handwriting Rows
  const fullPageOliRows = useMemo(() => {
    if (!lessonPack || !activeLesson) return [];
    if (grade === 1) {
      const targets = lessonPack.handwritingTargets.length > 0 ? lessonPack.handwritingTargets : ['a', 'ba', 'bà', 'cá'];
      const rows: Array<{ sample: string; traces: string[] }> = [];
      // 2 rows per main symbol/word + 1 sentence row
      for (const t of targets.slice(0, 4)) {
        const repeatCount = t.length <= 2 ? 4 : 2;
        rows.push({ sample: t, traces: Array(repeatCount).fill(t) });
        rows.push({ sample: t, traces: [t] });
      }
      const nextLetters = GRADE1_LETTERS.slice(0, 4).join('  ');
      rows.push({ sample: nextLetters, traces: [] });
      rows.push({ sample: 'Bé chăm đọc', traces: ['Bé chăm đọc'] });
      return rows;
    }

    if (grade === 2 || grade === 3) {
      const upper = activeLesson.writingChar || UPPER_LETTERS[0];
      const titleShort = activeLesson.title.split(' ').slice(0, 4).join(' ');
      return [
        { sample: upper, traces: [upper, upper, upper, upper] },
        { sample: upper, traces: [upper, upper] },
        { sample: `${upper}${upper.toLowerCase()}`, traces: [`${upper}${upper.toLowerCase()}`, `${upper}${upper.toLowerCase()}`] },
        { sample: titleShort, traces: [titleShort] },
        { sample: titleShort, traces: [] },
        { sample: lessonPack.dictationText.split('.')[0] + '.', traces: [] },
        { sample: '', traces: [] },
        { sample: '', traces: [] },
        { sample: '', traces: [] },
        { sample: '', traces: [] },
      ];
    }

    // Grades 4 - 5: neat penmanship & paragraph copying lines
    const firstSentence = lessonPack.dictationText.split('.')[0] + '.';
    const secondSentence = lessonPack.dictationText.split('.').slice(1).join('.').trim();
    return [
      { sample: activeLesson.title, traces: [] },
      { sample: firstSentence.slice(0, 42), traces: [] },
      { sample: '', traces: [] },
      { sample: '', traces: [] },
      { sample: secondSentence.slice(0, 42), traces: [] },
      { sample: '', traces: [] },
      { sample: '', traces: [] },
      { sample: '', traces: [] },
      { sample: '', traces: [] },
      { sample: '', traces: [] },
    ];
  }, [grade, activeLesson, lessonPack]);

  return (
    <div>
      {/* Controls (Hidden on Print) */}
      <div className="paper-card no-print" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div className="hero-kicker">In Phiếu Khổ Giấy A4 · Viết Tay Thực Tế Trên Giấy</div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Phiếu Bài Tập & Vở Tập Viết Ô Li Khổ A4</h1>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {mode === 'combined' && (
              <>
                <button type="button" className="btn btn-soft btn-sm" onClick={() => setRegenKey((k) => k + 1)}>
                  <RefreshCw size={15} /> Đổi bộ đề mới
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAnswers((s) => !s)}>
                  {showAnswers ? <EyeOff size={15} /> : <Eye size={15} />}
                  {showAnswers ? 'Ẩn đáp án' : 'Kèm đáp án phụ huynh'}
                </button>
              </>
            )}
            <button type="button" className="btn btn-primary btn-sm" id="btn-print-a4" onClick={() => window.print()}>
              <Printer size={15} /> In phiếu A4 / Lưu PDF
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14, alignItems: 'center' }}>
          <div className="segmented">
            <button
              type="button"
              id="a4-mode-combined"
              className={`seg-btn ${mode === 'combined' ? 'active' : ''}`}
              onClick={() => setMode('combined')}
            >
              <FileText size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Phiếu Bài tập + Ô li A4
            </button>
            <button
              type="button"
              id="a4-mode-handwriting"
              className={`seg-btn ${mode === 'handwriting-a4' ? 'active' : ''}`}
              onClick={() => setMode('handwriting-a4')}
            >
              <PenTool size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Phiếu Tập viết Ô li 4 dòng (Trọn trang A4)
            </button>
          </div>

          <select
            value={grade}
            onChange={(e) => {
              setGrade(Number(e.target.value) as Grade);
              setChapterId('all');
            }}
            style={{
              padding: '8px 12px',
              borderRadius: 10,
              border: '1px solid var(--border-strong)',
              background: '#fff',
              fontWeight: 700,
            }}
          >
            {[1, 2, 3, 4, 5].map((g) => (
              <option key={g} value={g}>
                Tiếng Việt Lớp {g}
              </option>
            ))}
          </select>

          {mode === 'combined' ? (
            <select
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: '#fff',
                fontWeight: 700,
                flex: 1,
                minWidth: 220,
              }}
            >
              <option value="all">Tổng hợp toàn khối {gradeMeta.label} (Tập 1 & Tập 2)</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Tập {ch.semester} · {ch.title}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={selectedLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: '#fff',
                fontWeight: 700,
                flex: 1,
                minWidth: 220,
              }}
            >
              {gradeLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  Tập {l.semester} · {l.lessonNumber}: {l.title}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* ==================== PRINTABLE A4: COMBINED MODE ==================== */}
      {mode === 'combined' && (
        <article className="a4-sheet">
          <div className="a4-header">
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase' }}>
                DuongLap Tiếng Việt Tiểu Học · SGK Kết Nối Tri Thức (2026–2027)
              </div>
              <h2 style={{ margin: '4px 0 2px', fontSize: 18, fontWeight: 800 }}>{worksheetTitle}</h2>
              <div style={{ fontSize: 13 }}>
                Họ và tên học sinh: <strong>{studentName}</strong> · Lớp: _____ · Ngày: ____/____/2026
              </div>
            </div>
            <div
              style={{
                border: '1.5px solid #222',
                borderRadius: 8,
                padding: '6px 14px',
                textAlign: 'center',
                minWidth: 96,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700 }}>ĐIỂM</div>
              <div style={{ height: 28 }} />
            </div>
          </div>

          {readingPassage && (
            <section style={{ marginBottom: 16 }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 14.5, fontWeight: 800 }}>
                I. ĐỌC THẦM ĐOẠN VĂN SAU:
              </h3>
              <div
                style={{
                  border: '1px solid #bbb',
                  borderRadius: 8,
                  padding: '10px 14px',
                  fontSize: 14,
                  lineHeight: 1.7,
                }}
              >
                {readingPassage}
              </div>
            </section>
          )}

          <section style={{ marginBottom: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 14.5, fontWeight: 800 }}>
              II. LUYỆN TẬP CHÍNH TẢ, ĐỌC HIỂU & LUYỆN TỪ VÀ CÂU ({questions.length} CÂU):
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              {questions.map((q, idx) => (
                <div key={q.id} style={{ fontSize: 13.5, breakInside: 'avoid' }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>
                    Câu {idx + 1}. {q.prompt}
                  </div>
                  {q.kind === 'mcq' && q.choices && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '4px 16px', paddingLeft: 14 }}>
                      {q.choices.map((c, ci) => (
                        <div key={c}>
                          {['A', 'B', 'C', 'D'][ci]}. {c}
                        </div>
                      ))}
                    </div>
                  )}
                  {q.kind === 'order' && q.wordChips && (
                    <div style={{ paddingLeft: 14 }}>
                      <div>Các thẻ từ: [ {q.wordChips.join(' ]  [ ')} ]</div>
                      <div style={{ marginTop: 6, borderBottom: '1px dotted #555', height: 18 }} />
                    </div>
                  )}
                  {q.kind === 'fill' && (
                    <div style={{ paddingLeft: 14, marginTop: 4 }}>
                      Trả lời: ....................................................................................
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section style={{ breakInside: 'avoid' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: 14.5, fontWeight: 800 }}>
              III. TẬP VIẾT Ô LI 4 DÒNG BẰNG TAY:
            </h3>
            <div style={{ fontSize: 13.5, marginBottom: 8 }}>{writingPrompt}</div>
            <div className="a4-oli-stack">
              {oliLines.map((sample, i) => (
                <div key={i} className="a4-oli-row">
                  {sample && <span className="a4-oli-sample">{sample}</span>}
                  {sample && <span className="a4-oli-trace">{sample}</span>}
                  {sample && sample.length <= 4 && <span className="a4-oli-trace">{sample}</span>}
                </div>
              ))}
            </div>
          </section>

          {showAnswers && (
            <section style={{ marginTop: 22, borderTop: '2px dashed #555', paddingTop: 12, breakBefore: 'auto' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 800 }}>
                ĐÁP ÁN DÀNH CHO PHỤ HUYNH / GIÁO VIÊN:
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px 14px', fontSize: 12.5 }}>
                {questions.map((q, idx) => (
                  <div key={`ans-${q.id}`}>
                    <strong>Câu {idx + 1}:</strong> {q.answer}
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      )}

      {/* ==================== PRINTABLE A4: DEDICATED 4-LINE Ô LI HANDWRITING SHEET ==================== */}
      {mode === 'handwriting-a4' && activeLesson && lessonPack && (
        <article className="a4-sheet">
          <div className="a4-header">
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase' }}>
                Phiếu Tập Viết Chữ Đẹp Ô Li 4 Dòng · SGK Kết Nối Tri Thức (2026–2027)
              </div>
              <h2 style={{ margin: '4px 0 2px', fontSize: 18, fontWeight: 800 }}>
                Lớp {grade} · Tập {activeLesson.semester} · {activeLesson.lessonNumber}: {activeLesson.title}
              </h2>
              <div style={{ fontSize: 13 }}>
                Họ và tên học sinh: <strong>{studentName}</strong> · Lớp: _____ · Ngày: ____/____/2026
              </div>
            </div>
            <div
              style={{
                border: '1.5px solid #222',
                borderRadius: 8,
                padding: '6px 12px',
                textAlign: 'center',
                minWidth: 112,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700 }}>NHẬN XÉT</div>
              <div style={{ height: 28 }} />
            </div>
          </div>

          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              padding: '8px 12px',
              marginBottom: 14,
              fontSize: 13,
            }}
          >
            <strong>Hướng dẫn viết tay:</strong> Ngồi thẳng lưng, cầm bút bằng 3 ngón tay (ngón cái, ngón trỏ, ngón giữa).
            Tô cẩn thận theo chữ mẫu in mờ rồi viết đều nét, đúng độ cao li cho đến hết dòng.
            {grade >= 2 && (
              <div style={{ marginTop: 4 }}>
                <strong>Đoạn chép mẫu:</strong> {lessonPack.dictationText}
              </div>
            )}
          </div>

          <div className="a4-oli-stack">
            {fullPageOliRows.map((row, idx) => (
              <div key={idx} className="a4-oli-row" style={{ breakInside: 'avoid' }}>
                {row.sample && <span className="a4-oli-sample">{row.sample}</span>}
                {row.traces.map((tr, ti) => (
                  <span key={ti} className="a4-oli-trace">
                    {tr}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}
