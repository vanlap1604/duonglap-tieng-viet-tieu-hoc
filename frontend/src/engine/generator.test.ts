import { describe, expect, it } from 'vitest';
import { ALL_CHAPTERS, ALL_LESSONS, getChaptersByGrade, getLessonsByGrade } from '../data/curriculum';
import { ALL_READINGS, getReadingForLesson } from '../data/readings';
import { buildLessonStudyPack } from './lessonContent';
import {
  checkVietnameseAnswer,
  generateGradeExam,
  generateLessonQuestions,
  gradeDictation,
} from './questionGenerator';
import { buildSpeechSegments, formatVietnameseLessonForSpeech } from './speech';

describe('SGK Tiếng Việt Tiểu Học 2026-2027 Curriculum Coverage', () => {
  it('covers all 5 primary grades with complete Tập 1 and Tập 2 chapters and 376 lessons', () => {
    expect(ALL_CHAPTERS.length).toBe(49);
    expect(ALL_LESSONS.length).toBe(376);

    const expectedCounts: Record<number, number> = {
      1: 128, // 83 Tập 1 + 45 Tập 2
      2: 62,
      3: 62,
      4: 62,
      5: 62,
    };

    for (const grade of [1, 2, 3, 4, 5] as const) {
      const sem1 = getChaptersByGrade(grade, 1);
      const sem2 = getChaptersByGrade(grade, 2);
      expect(sem1.length).toBeGreaterThanOrEqual(4);
      expect(sem2.length).toBeGreaterThanOrEqual(4);
      expect(getLessonsByGrade(grade).length).toBe(expectedCounts[grade]);
    }
  });

  it('has dedicated, concrete textbook reading passages and comprehension Q&A for all 376/376 lessons', () => {
    expect(Object.keys(ALL_READINGS).length).toBe(376);

    const forbiddenBoilerplate = [
      'mang đến cho em nhiều điều gần gũi và thú vị',
      'gợi lên những hình ảnh thật trong sáng và gần gũi',
      'Hôm nay bé học Bài',
      'Trong hành trình chinh phục Tiếng Việt lớp 5',
    ];

    for (const lesson of ALL_LESSONS) {
      const entry = getReadingForLesson(lesson.id);
      expect(entry, `Missing reading entry for ${lesson.id} (${lesson.title})`).toBeDefined();
      if (!entry) continue;

      expect(entry.passage.trim().length, `Short passage for ${lesson.id}`).toBeGreaterThan(25);
      for (const bad of forbiddenBoilerplate) {
        expect(entry.passage, `Boilerplate found in ${lesson.id}`).not.toContain(bad);
      }

      expect(entry.vocab.length, `Missing vocab for ${lesson.id}`).toBeGreaterThanOrEqual(2);
      for (const [w, m] of entry.vocab) {
        expect(w.trim().length).toBeGreaterThan(0);
        expect(m.trim().length).toBeGreaterThan(5);
      }

      expect(entry.comprehension.question.trim().length).toBeGreaterThan(8);
      expect(entry.comprehension.choices.length).toBe(4);
      expect(new Set(entry.comprehension.choices).size, `Duplicate choices in ${lesson.id}`).toBe(4);
      expect(entry.comprehension.explanation.trim().length).toBeGreaterThan(5);
      expect(entry.discussion.length).toBeGreaterThanOrEqual(2);
      expect(entry.dictation.trim().length).toBeGreaterThan(10);

      if (lesson.grade === 1 && lesson.semester === 1) {
        expect(entry.spellingBreakdown?.length ?? 0, `Missing breakdown for ${lesson.id}`).toBeGreaterThanOrEqual(2);
      }

      const pack = buildLessonStudyPack(lesson);
      expect(pack.readingPassage).toBe(entry.passage);
      expect(pack.isCustomReading).toBe(false);
      expect(pack.objectives.length).toBeGreaterThanOrEqual(1);
      expect(pack.knowledgeRules.length).toBeGreaterThanOrEqual(1);
      if (lesson.grade >= 2) {
        expect(pack.essayGuide).toBeDefined();
      }
    }
  });

  it('supports optional parent/teacher custom textbook reading override', () => {
    const sample = ALL_LESSONS.find((l) => l.id === 'tv2-t1-b07')!;
    const customText = 'Bỗng dưng gió ào ào nổi lên. Có một tiếng động gì lạ lắm.';
    const pack = buildLessonStudyPack(sample, customText);
    expect(pack.isCustomReading).toBe(true);
    expect(pack.readingPassage).toBe(customText);
    expect(pack.readingAudioScript).toContain(customText);
  });
});

describe('Exercise Generator, Answer Checking & Dictation Grader', () => {
  it('generates valid non-empty questions with concrete reading comprehension, fill, and sentence-order types for every grade', () => {
    for (const grade of [1, 2, 3, 4, 5] as const) {
      const sampleLesson = getLessonsByGrade(grade)[0];
      const pack = buildLessonStudyPack(sampleLesson);
      const qs = generateLessonQuestions(sampleLesson, 8);
      expect(qs.length).toBe(8);
      expect(qs.some((q) => q.category === 'doc-hieu' && q.prompt === pack.comprehension?.question)).toBe(true);
      for (const q of qs) {
        expect(q.prompt.length).toBeGreaterThan(5);
        expect(q.answer.length).toBeGreaterThan(0);
        expect(checkVietnameseAnswer(q, q.answer)).toBe(true);
        if (q.kind === 'mcq') {
          expect(q.choices).toContain(q.answer);
        }
      }
      expect(qs.some((q) => q.kind === 'order')).toBe(true);
      expect(qs.some((q) => q.kind === 'fill')).toBe(true);
    }
  });

  it('generates 15-question timed exams cleanly for all 5 grades', () => {
    for (const grade of [1, 2, 3, 4, 5] as const) {
      const exam = generateGradeExam(grade, 15);
      expect(exam.length).toBe(15);
    }
  });

  it('grades dictation word-by-word accurately', () => {
    const target = 'Em là học sinh lớp Một.';
    const perfect = gradeDictation(target, 'Em là học sinh lớp Một.');
    expect(perfect.accuracy).toBe(100);
    expect(perfect.correctWords).toBe(6);

    const partial = gradeDictation(target, 'Em là học xinh lớp Một');
    expect(partial.correctWords).toBe(5);
    expect(partial.diffs[3].correct).toBe(false);
    expect(partial.diffs[3].expected).toBe('sinh');
  });

  it('formats Vietnamese spelling pairs naturally for Northern female TTS', () => {
    const out = formatVietnameseLessonForSpeech('Phân biệt c/k, g/gh, ch/tr trong SGK HK1');
    expect(out).toContain('cờ và ca');
    expect(out).toContain('gờ đơn và gờ ghép');
    expect(out).toContain('chờ và trờ');
    expect(out).toContain('sách giáo khoa');
  });

  it('expands paired letters like A a, B b, E e, Ê ê, Ch ch with explicit breathing pauses', () => {
    const aFormatted = formatVietnameseLessonForSpeech('Bài 1: A a');
    expect(aFormatted).toContain('chữ a in hoa || và chữ a in thường');
    const aSegs = buildSpeechSegments(aFormatted, false);
    expect(aSegs.length).toBeGreaterThanOrEqual(2);
    expect(aSegs[0].pauseAfterMs).toBeGreaterThanOrEqual(450);

    const eFormatted = formatVietnameseLessonForSpeech('Bài 4: E e, Ê ê');
    expect(eFormatted).toContain('chữ e in hoa');
    expect(eFormatted).toContain('chữ ê in thường');

    const chFormatted = formatVietnameseLessonForSpeech('Bài 14: Ch ch, Kh kh');
    expect(chFormatted).toContain('âm chờ viết hoa');
    expect(chFormatted).toContain('âm khờ viết thường');
  });
});
