import { Eye, EyeOff, Printer, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getChaptersByGrade, getGradeMeta } from '../data/curriculum';
import { buildLessonStudyPack } from '../engine/lessonContent';
import { generateGradeExam, generateLessonQuestions } from '../engine/questionGenerator';
import type { ExerciseQuestion, Grade } from '../types/vietnamese';

interface WorksheetViewProps {
  initialGrade: Grade;
  studentName: string;
}

export function WorksheetView({ initialGrade, studentName }: WorksheetViewProps) {
  const [grade, setGrade] = useState<Grade>(initialGrade);
  const [chapterId, setChapterId] = useState<string>('all');
  const [showAnswers, setShowAnswers] = useState(false);
  const [regenKey, setRegenKey] = useState(0);

  const chapters = useMemo(() => getChaptersByGrade(grade), [grade]);
  const gradeMeta = getGradeMeta(grade);

  const { questions, writingPrompt, readingPassage, worksheetTitle } = useMemo(() => {
    // Use regenKey to trigger fresh problem generation
    void regenKey;
    if (chapterId === 'all') {
      const qs = generateGradeExam(grade, 14);
      const firstLesson = chapters[0]?.lessons[0];
      const pack = firstLesson ? buildLessonStudyPack(firstLesson) : undefined;
      return {
        questions: qs,
        readingPassage: pack?.readingPassage ?? '',
        writingPrompt:
          grade === 1
            ? 'Tập chép thật nắn nót 2 dòng câu sau: "Bé chăm chỉ tập đọc và viết chữ ngay ngắn mỗi ngày."'
            : pack?.essayGuide?.samplePrompt ?? 'Viết đoạn văn ngắn (4 – 6 câu) kể về một ngày đi học vui của em.',
        worksheetTitle: `PHIẾU BÀI TẬP TỔNG HỢP TIẾNG VIỆT ${gradeMeta.label.toUpperCase()}`,
      };
    }

    const ch = chapters.find((c) => c.id === chapterId) ?? chapters[0];
    const picked: ExerciseQuestion[] = [];
    const seen = new Set<string>();
    for (const l of ch.lessons) {
      if (picked.length >= 14) break;
      for (const q of generateLessonQuestions(l, 4)) {
        if (picked.length >= 14) break;
        if (seen.has(q.prompt)) continue;
        seen.add(q.prompt);
        picked.push(q);
      }
    }
    const pack = ch.lessons[0] ? buildLessonStudyPack(ch.lessons[0]) : undefined;
    return {
      questions: picked,
      readingPassage: pack?.readingPassage ?? '',
      writingPrompt:
        grade === 1
          ? `Tập chép câu sau vào dòng kẻ: "${pack?.dictationText ?? 'Bé chăm ngoan học giỏi.'}"`
          : pack?.essayGuide?.samplePrompt ?? `Viết đoạn văn ngắn gắn với chủ điểm "${ch.title}".`,
      worksheetTitle: `PHIẾU LUYỆN TẬP ${gradeMeta.label.toUpperCase()} — ${ch.title.toUpperCase()}`,
    };
  }, [grade, chapterId, chapters, gradeMeta.label, regenKey]);

  return (
    <div>
      {/* Controls (Hidden on Print) */}
      <div className="paper-card no-print" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div className="hero-kicker">In Phiếu Luyện Tập Khổ Giấy A4</div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>Phiếu Bài Tập Tiếng Việt Tự Sinh</h1>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setRegenKey((k) => k + 1)}>
              <RefreshCw size={15} /> Đổi bộ đề mới
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAnswers((s) => !s)}>
              {showAnswers ? <EyeOff size={15} /> : <Eye size={15} />}
              {showAnswers ? 'Ẩn đáp án' : 'Kèm đáp án phụ huynh'}
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
              <Printer size={15} /> In phiếu A4 / Lưu PDF
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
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
              minWidth: 240,
            }}
          >
            <option value="all">Tổng hợp toàn khối {gradeMeta.label} (Tập 1 & Tập 2)</option>
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Tập {ch.semester} · {ch.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <article className="a4-sheet">
        <div className="a4-header">
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase' }}>
              DuongLap Tiếng Việt Tiểu Học · SGK Kết Nối Tri Thức (2026–2027)
            </div>
            <h2 style={{ margin: '4px 0 2px', fontSize: 18, fontWeight: 900 }}>{worksheetTitle}</h2>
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

        {/* Part I: Reading */}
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
                fontFamily: 'Georgia, serif',
                fontSize: 14,
                lineHeight: 1.65,
              }}
            >
              {readingPassage}
            </div>
          </section>
        )}

        {/* Part II: Questions */}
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

        {/* Part III: Writing */}
        <section style={{ breakInside: 'avoid' }}>
          <h3 style={{ margin: '0 0 6px', fontSize: 14.5, fontWeight: 800 }}>
            III. TẬP CHÉP / VIẾT ĐOẠN VĂN NGẮN:
          </h3>
          <div style={{ fontSize: 13.5, marginBottom: 8 }}>{writingPrompt}</div>
          <div className="a4-writing-lines">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="a4-line" />
            ))}
          </div>
        </section>

        {/* Optional Answer Key */}
        {showAnswers && (
          <section style={{ marginTop: 22, borderTop: '2px dashed #555', paddingTop: 12, breakBefore: 'auto' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 900 }}>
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
    </div>
  );
}
