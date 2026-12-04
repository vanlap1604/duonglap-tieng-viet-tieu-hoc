import { getChapterById } from '../data/curriculum';
import { getReadingForLesson, type LessonReadingEntry, type ReadingGenre } from '../data/readings';
import { ESSAY_GUIDES, GRAMMAR_BANKS, SPELLING_BANKS, type EssayGuideTemplate } from '../data/spellingRules';
import type { LessonItem } from '../types/vietnamese';

export interface PhonicsCard {
  symbol: string;
  readGuide: string;
  examples: string[];
}

export interface VocabItem {
  word: string;
  meaning: string;
}

export interface KnowledgeRule {
  badge: string;
  title: string;
  summary: string;
  examples: string[];
}

export interface LessonStudyPack {
  lesson: LessonItem;
  chapterTitle: string;
  genre: ReadingGenre;
  objectives: string[];
  phonicsCards: PhonicsCard[];
  spellingBreakdown?: string[];
  readingTitle: string;
  readingPassage: string;
  isCustomReading: boolean;
  readingAudioScript: string;
  vocabList: VocabItem[];
  comprehension?: LessonReadingEntry['comprehension'];
  discussionQuestions: string[];
  knowledgeRules: KnowledgeRule[];
  dictationTitle: string;
  dictationText: string;
  handwritingTargets: string[];
  essayGuide?: EssayGuideTemplate;
  owlTip: string;
}

function buildPhonicsBreakdown(symbol: string, examples: string[]): PhonicsCard {
  const clean = symbol.trim();
  const matchingExamples = examples.filter((w) => w.toLowerCase().includes(clean.toLowerCase().split(' ')[0]));
  const useExamples = matchingExamples.length > 0 ? matchingExamples : examples.slice(0, 3);
  if (clean.toLowerCase().includes('dấu')) {
    return {
      symbol: clean,
      readGuide: `Đặt ${clean} vào âm chính của tiếng, phát âm rõ độ cao của thanh điệu.`,
      examples: useExamples,
    };
  }
  return {
    symbol: clean,
    readGuide:
      clean.length === 1
        ? `Phát âm tròn vành rõ chữ "${clean}", kết hợp với phụ âm/nguyên âm và 6 thanh điệu.`
        : `Đọc nối liền các chữ cái tạo thành âm/vần "${clean}", đánh vần chậm rồi đọc trơn.`,
    examples: useExamples,
  };
}

function resolveReadingData(lesson: LessonItem, chapterTitle: string): {
  genre: ReadingGenre;
  passage: string;
  spellingBreakdown?: string[];
  vocab: VocabItem[];
  comprehension?: LessonReadingEntry['comprehension'];
  discussion: string[];
  dictation: string;
} {
  const entry = getReadingForLesson(lesson.id);
  if (entry) {
    return {
      genre: entry.genre,
      passage: entry.passage,
      spellingBreakdown: entry.spellingBreakdown,
      vocab: entry.vocab.map(([word, meaning]) => ({ word, meaning })),
      comprehension: entry.comprehension,
      discussion: entry.discussion,
      dictation: entry.dictation,
    };
  }

  // Safety fallback (never hit for any of the 376 official lessons)
  const words = lesson.sampleWords ?? ['chăm chỉ', 'yêu thương'];
  return {
    genre: lesson.grade === 1 && lesson.semester === 1 ? 'Học vần' : 'Truyện kể',
    passage: `${lesson.title}. ${words.join(', ')}.`,
    vocab: words.slice(0, 2).map((w) => ({
      word: w,
      meaning: `Từ ngữ trọng tâm của bài "${lesson.title}".`,
    })),
    discussion: [
      `Em thích nhất chi tiết nào trong bài "${lesson.title}"?`,
      `Bài học gắn với chủ điểm "${chapterTitle.replace(/^Chủ điểm \d+:\s*/i, '')}" gợi cho em suy nghĩ gì?`,
    ],
    dictation: `${lesson.title}. Em luôn chăm ngoan học tốt.`,
  };
}

function matchSpellingRules(lesson: LessonItem): KnowledgeRule[] {
  const focus = `${lesson.spellingFocus ?? ''} ${lesson.grammarFocus ?? ''} ${lesson.title}`.toLowerCase();
  const matchedKeys = new Set<string>();
  const rules: KnowledgeRule[] = [];

  const checks: Array<[string, string[]]> = [
    ['c-k', ['c/k', 'i i, k k', 'k']],
    ['g-gh', ['g/gh', 'gh']],
    ['ng-ngh', ['ng/ngh', 'ngh']],
    ['ch-tr', ['ch/tr', 'tr']],
    ['s-x', ['s/x']],
    ['l-n', ['l/n']],
    ['r-d-gi', ['r/d/gi', 'd/gi', 'v/d']],
    ['hoi-nga', ['hỏi/ngã', 'dấu hỏi', 'dấu ngã']],
    ['van-cuoi', ['an/ang', 'ăn/ăng', 'ân/âng', 'ac/at', 'at/ac', 'iên/iêng', 'uôn/uông', 'ươn/ương']],
    ['viet-hoa', ['cơ quan', 'tổ chức', 'tên địa lí', 'tên người', 'tôn trọng']],
    ['viet-hoa-nuoc-ngoai', ['nước ngoài', 'xa-ha-ra', 'mát-xơ-va', 'bét-tô-ven', 'y-éc-xanh']],
  ];

  for (const [key, needles] of checks) {
    if (needles.some((n) => focus.includes(n))) {
      matchedKeys.add(key);
    }
  }

  for (const key of matchedKeys) {
    const sample = SPELLING_BANKS.find((s) => s.ruleKey === key);
    if (sample) {
      rules.push({
        badge: 'Chính tả',
        title: sample.ruleTitle,
        summary: sample.ruleTip,
        examples: [sample.answer],
      });
    }
  }

  return rules.slice(0, 2);
}

function matchGrammarRules(lesson: LessonItem): KnowledgeRule[] {
  const focus = `${lesson.grammarFocus ?? ''} ${lesson.writingFocus ?? ''}`.toLowerCase();
  const rules: KnowledgeRule[] = [];

  const keywordMap: Array<[string, string[]]> = [
    ['tu-loai-2', ['sự vật', 'hoạt động', 'đặc điểm']],
    ['kieu-cau-2', ['câu giới thiệu', 'câu nêu hoạt động', 'câu nêu đặc điểm']],
    ['dau-cau-2', ['dấu chấm', 'dấu phẩy', 'dấu hai chấm', 'dấu câu']],
    ['so-sanh-3', ['so sánh']],
    ['cau-cam-khien-3', ['câu cảm', 'câu khiến', 'câu kể', 'câu hỏi']],
    ['trai-nghia-3', ['trái nghĩa', 'nghĩa giống nhau']],
    ['danh-dong-tinh-4', ['danh từ', 'động từ', 'tính từ']],
    ['nhan-hoa-4', ['nhân hoá', 'nhân hóa']],
    ['cn-vn-4', ['chủ ngữ', 'vị ngữ', 'thành phần chính', 'câu']],
    ['trang-ngu-4', ['trạng ngữ']],
    ['dai-tu-5', ['đại từ']],
    ['tu-da-nghia-5', ['đồng nghĩa', 'đa nghĩa']],
    ['ket-tu-5', ['kết từ']],
    ['cau-ghep-5', ['câu ghép', 'câu đơn']],
    ['diep-ngu-5', ['điệp từ', 'điệp ngữ']],
    ['lien-ket-cau-5', ['liên kết câu']],
  ];

  const added = new Set<string>();
  for (const [topicKey, keywords] of keywordMap) {
    if (keywords.some((kw) => focus.includes(kw))) {
      const bank = GRAMMAR_BANKS.find((g) => g.topicKey === topicKey);
      if (bank && !added.has(bank.ruleTitle)) {
        added.add(bank.ruleTitle);
        rules.push({
          badge: 'Luyện từ & câu',
          title: bank.ruleTitle,
          summary: bank.ruleSummary,
          examples: [bank.explanation],
        });
      }
    }
  }

  // Fallback grade-appropriate grammar rule if none specifically matched
  if (rules.length === 0 && lesson.grade >= 2) {
    const gradeBanks = GRAMMAR_BANKS.filter((g) => lesson.grade >= g.gradeMin && lesson.grade <= g.gradeMax);
    if (gradeBanks.length > 0) {
      const idx = lesson.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % gradeBanks.length;
      const pick = gradeBanks[idx];
      rules.push({
        badge: 'Luyện từ & câu',
        title: pick.ruleTitle,
        summary: pick.ruleSummary,
        examples: [pick.explanation],
      });
    }
  }

  return rules.slice(0, 2);
}

function matchEssayGuide(lesson: LessonItem): EssayGuideTemplate | undefined {
  if (lesson.grade === 1) return undefined;
  const wf = (lesson.writingFocus ?? '').toLowerCase();
  if (wf.includes('ý kiến') || wf.includes('tán thành') || wf.includes('phản đối')) {
    return ESSAY_GUIDES.find((e) => e.key === 'neu-y-kien');
  }
  if (wf.includes('phong cảnh') || wf.includes('tả người')) {
    return ESSAY_GUIDES.find((e) => e.key === 'ta-phong-canh-ta-nguoi');
  }
  if (wf.includes('kể chuyện') || wf.includes('câu chuyện') || wf.includes('tưởng tượng')) {
    return ESSAY_GUIDES.find((e) => e.key === 'ke-chuyen-sang-tao');
  }
  if (wf.includes('con vật') || wf.includes('cây cối')) {
    return ESSAY_GUIDES.find((e) => e.key === 'ta-con-vat-cay-coi');
  }
  if (wf.includes('người thân') || wf.includes('gia đình') || wf.includes('hoạt động') || wf.includes('tình cảm')) {
    return ESSAY_GUIDES.find((e) => e.key === 'ke-viec-gia-dinh');
  }
  return ESSAY_GUIDES.find((e) => lesson.grade >= e.gradeMin && lesson.grade <= e.gradeMax) ?? ESSAY_GUIDES[0];
}

export function buildLessonStudyPack(lesson: LessonItem, customReadingText?: string): LessonStudyPack {
  const chapter = getChapterById(lesson.chapterId);
  const chapterTitle = chapter?.title ?? `Tiếng Việt Lớp ${lesson.grade}`;

  const phonicsCards: PhonicsCard[] =
    lesson.phonics && lesson.phonics.length > 0
      ? lesson.phonics.map((sym) => buildPhonicsBreakdown(sym, lesson.sampleWords ?? []))
      : [];

  const resolved = resolveReadingData(lesson, chapterTitle);
  const trimmedCustom = customReadingText?.trim();
  const isCustomReading = Boolean(trimmedCustom);
  const activePassage = trimmedCustom || resolved.passage;

  const spellingRules = matchSpellingRules(lesson);
  const grammarRules = matchGrammarRules(lesson);
  const knowledgeRules: KnowledgeRule[] = [...spellingRules, ...grammarRules];

  if (knowledgeRules.length === 0) {
    knowledgeRules.push({
      badge: lesson.grade === 1 ? 'Đánh vần & Đọc trơn' : 'Ghi nhớ bài học',
      title: lesson.spellingFocus || `Trọng tâm ${lesson.lessonNumber}: ${lesson.title}`,
      summary:
        lesson.grade === 1
          ? 'Quan sát vị trí các nét chữ trên dòng kẻ ô li, đánh vần chậm từng âm – vần rồi đọc trơn cả tiếng, cả câu.'
          : 'Đọc kĩ văn bản, xác định từ khoá chính và vận dụng đúng quy tắc chính tả, dấu câu khi viết.',
      examples: lesson.sampleWords?.slice(0, 4) ?? ['Đọc to, rõ ràng, ngắt nghỉ đúng dấu phẩy và dấu chấm.'],
    });
  }

  const objectives: string[] = [];
  if (lesson.grade === 1 && lesson.semester === 1) {
    objectives.push(`Nhận diện, đánh vần và đọc trơn âm/vần: ${(lesson.phonics ?? [lesson.title]).join(', ')}.`);
    objectives.push(`In phiếu ô li A4 tập viết chữ mẫu "${lesson.writingChar || 'a'}" bằng tay thật ngay ngắn.`);
  } else {
    objectives.push(`Đọc trơn, diễn cảm và hiểu nội dung chính bài "${lesson.title}".`);
  }
  if (lesson.spellingFocus) objectives.push(`Chính tả / Viết: ${lesson.spellingFocus}.`);
  if (lesson.grammarFocus) {
    const cleanGrammar = lesson.grammarFocus.replace(/^Luyện từ và câu:\s*/i, '');
    objectives.push(`Luyện từ và câu: ${cleanGrammar}.`);
  }
  if (lesson.writingFocus && lesson.grade >= 2) objectives.push(`Tập làm văn: ${lesson.writingFocus}.`);
  if (lesson.speakingFocus) objectives.push(`${lesson.speakingFocus}.`);

  const handwritingTargets =
    lesson.grade === 1 && lesson.semester === 1
      ? Array.from(new Set([lesson.writingChar || 'a', ...(lesson.sampleWords ?? []).slice(0, 3)]))
      : [lesson.writingChar || 'A', ...(lesson.sampleWords ?? [lesson.title.split(' ')[0]]).slice(0, 2)];

  const owlTip =
    lesson.grade === 1
      ? 'Mẹo của Cô Cú Mèo: Bé hãy nhấn nút Nghe đọc mẫu 2 lần, chỉ tay theo từng tiếng rồi đọc to theo cô. Sau đó nhờ bố mẹ in phiếu ô li A4 để bé tập viết bằng bút chì nhé!'
      : lesson.grade <= 3
        ? 'Mẹo của Cô Cú Mèo: Khi nghe – viết chính tả, hãy đọc nhẩm lại từng câu để kiểm tra dấu hỏi/ngã, ch/tr, s/x, l/n nhé!'
        : 'Mẹo của Cô Cú Mèo: Để bài văn hay hơn, hãy lập dàn ý 3 phần rõ ràng và dùng ít nhất 1 hình ảnh so sánh hoặc nhân hoá!';

  // Build expressive, warmly paced audio script so letters like "A a" or "E e, Ê ê"
  // are never rushed together and reading passages breathe naturally.
  let readingAudioScript: string;
  if (lesson.grade === 1 && lesson.semester === 1) {
    if (isCustomReading) {
      readingAudioScript = `Chào con yêu! || Hôm nay cô trò mình cùng đọc ${lesson.lessonNumber}: ${lesson.title}. || ${activePassage}`;
    } else {
      const words = lesson.sampleWords ?? [];
      const wordRoll = words.map((w) => `${w}.`).join(' || ');
      readingAudioScript = `Chào con yêu! || Hôm nay cô trò mình cùng học ${lesson.lessonNumber}: ${lesson.title}. || Con hãy lắng nghe và đọc to từng tiếng theo cô nhé: || ${wordRoll} || Bây giờ chúng mình cùng đọc câu ứng dụng: || ${activePassage}`;
    }
  } else {
    readingAudioScript = `Xin mời các em cùng lắng nghe bài đọc: ${lesson.lessonNumber}, ${lesson.title}. || ${activePassage}`;
  }

  return {
    lesson,
    chapterTitle,
    genre: resolved.genre,
    objectives,
    phonicsCards,
    spellingBreakdown: resolved.spellingBreakdown,
    readingTitle: lesson.readingTitle || `${lesson.lessonNumber}: ${lesson.title}`,
    readingPassage: activePassage,
    isCustomReading,
    readingAudioScript,
    vocabList: resolved.vocab,
    comprehension: resolved.comprehension,
    discussionQuestions: resolved.discussion,
    knowledgeRules,
    dictationTitle: `Chính tả Nghe – Viết: ${lesson.title}`,
    dictationText: resolved.dictation,
    handwritingTargets,
    essayGuide: matchEssayGuide(lesson),
    owlTip,
  };
}
