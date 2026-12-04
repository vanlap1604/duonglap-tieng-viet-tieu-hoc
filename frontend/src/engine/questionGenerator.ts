import { getChapterById, getLessonById, getLessonsByGrade } from '../data/curriculum';
import { GRAMMAR_BANKS, SPELLING_BANKS } from '../data/spellingRules';
import type { ExerciseQuestion, Grade, LessonItem } from '../types/vietnamese';
import { buildLessonStudyPack } from './lessonContent';

function shuffle<T>(items: T[], seed?: number): T[] {
  const arr = [...items];
  let s = seed ?? Math.floor(Math.random() * 100000);
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const SENTENCE_BUILD_BANK: Record<Grade, Array<{ words: string[]; answer: string; hint: string }>> = {
  1: [
    { words: ['Bé', 'chăm chỉ', 'tập đọc', 'mỗi ngày.'], answer: 'Bé chăm chỉ tập đọc mỗi ngày.', hint: 'Chủ thể "Bé" đứng đầu câu.' },
    { words: ['Bà', 'kể chuyện', 'cho', 'bé nghe.'], answer: 'Bà kể chuyện cho bé nghe.', hint: 'Ai kể chuyện cho ai?' },
    { words: ['Mùa xuân', 'trăm hoa', 'đua nở.'], answer: 'Mùa xuân trăm hoa đua nở.', hint: 'Từ chỉ mùa đứng đầu câu.' },
    { words: ['Em', 'rất yêu', 'mái trường', 'mến yêu.'], answer: 'Em rất yêu mái trường mến yêu.', hint: 'Bắt đầu bằng chữ "Em".' },
  ],
  2: [
    { words: ['Chúng em', 'rất vui', 'khi', 'đến trường.'], answer: 'Chúng em rất vui khi đến trường.', hint: '"Chúng em" đứng đầu câu.' },
    { words: ['Cô giáo', 'dịu dàng', 'dạy em', 'từng nét chữ.'], answer: 'Cô giáo dịu dàng dạy em từng nét chữ.', hint: '"Cô giáo" là chủ thể của câu.' },
    { words: ['Tiếng chim', 'hót líu lo', 'trên cành cây', 'xanh mát.'], answer: 'Tiếng chim hót líu lo trên cành cây xanh mát.', hint: 'Cái gì hót ở đâu?' },
    { words: ['Em', 'luôn giữ gìn', 'sách vở', 'thật sạch đẹp.'], answer: 'Em luôn giữ gìn sách vở thật sạch đẹp.', hint: 'Sắp xếp theo thứ tự: Ai – làm gì – như thế nào.' },
  ],
  3: [
    { words: ['Sáng nay,', 'bầu trời', 'trong xanh', 'và mát mẻ.'], answer: 'Sáng nay, bầu trời trong xanh và mát mẻ.', hint: 'Từ chỉ thời gian "Sáng nay," đứng đầu câu.' },
    { words: ['Những chùm hoa phượng', 'nở đỏ rực', 'khắp sân trường.'], answer: 'Những chùm hoa phượng nở đỏ rực khắp sân trường.', hint: 'Tìm cụm từ chỉ sự vật đứng đầu câu.' },
    { words: ['Học sinh lớp Ba', 'hăng say', 'đọc sách', 'trong thư viện.'], answer: 'Học sinh lớp Ba hăng say đọc sách trong thư viện.', hint: 'Ai – làm gì – ở đâu?' },
    { words: ['Dòng sông quê hương', 'uốn lượn', 'như dải lụa mềm.'], answer: 'Dòng sông quê hương uốn lượn như dải lụa mềm.', hint: 'Câu có sử dụng biện pháp so sánh với từ "như".' },
  ],
  4: [
    { words: ['Để học tốt Tiếng Việt,', 'em', 'chăm chỉ', 'đọc sách mỗi ngày.'], answer: 'Để học tốt Tiếng Việt, em chăm chỉ đọc sách mỗi ngày.', hint: 'Trạng ngữ chỉ mục đích đứng đầu câu.' },
    { words: ['Dưới ánh nắng ban mai,', 'những giọt sương', 'lấp lánh', 'như hạt ngọc.'], answer: 'Dưới ánh nắng ban mai, những giọt sương lấp lánh như hạt ngọc.', hint: 'Đặt trạng ngữ trước dấu phẩy rồi tới Chủ ngữ – Vị ngữ.' },
    { words: ['Mùa thu về,', 'chị gió', 'khẽ hát ru', 'hàng tre xanh.'], answer: 'Mùa thu về, chị gió khẽ hát ru hàng tre xanh.', hint: 'Câu sử dụng biện pháp nhân hoá "chị gió".' },
    { words: ['Nhờ sự đoàn kết,', 'tập thể lớp em', 'đã hoàn thành', 'tốt nhiệm vụ.'], answer: 'Nhờ sự đoàn kết, tập thể lớp em đã hoàn thành tốt nhiệm vụ.', hint: 'Trạng ngữ chỉ nguyên nhân "Nhờ..." đứng đầu câu.' },
  ],
  5: [
    { words: ['Tuy trời mưa rất to,', 'nhưng các bạn', 'vẫn đến lớp', 'đúng giờ.'], answer: 'Tuy trời mưa rất to, nhưng các bạn vẫn đến lớp đúng giờ.', hint: 'Câu ghép dùng cặp kết từ "Tuy ... nhưng ...".' },
    { words: ['Vì em', 'chăm chỉ luyện viết', 'nên chữ viết', 'ngày càng đẹp hơn.'], answer: 'Vì em chăm chỉ luyện viết nên chữ viết ngày càng đẹp hơn.', hint: 'Câu ghép quan hệ nguyên nhân – kết quả ("Vì ... nên ...").' },
    { words: ['Bình minh vừa hé rạng,', 'cánh đồng lúa', 'đã rộn ràng', 'tiếng chim ca.'], answer: 'Bình minh vừa hé rạng, cánh đồng lúa đã rộn ràng tiếng chim ca.', hint: 'Câu ghép gồm hai vế nối trực tiếp bằng dấu phẩy.' },
    { words: ['Mỗi trang sách hay', 'mở ra trước mắt em', 'một chân trời', 'tri thức mới.'], answer: 'Mỗi trang sách hay mở ra trước mắt em một chân trời tri thức mới.', hint: 'Chủ ngữ là "Mỗi trang sách hay".' },
  ],
};

const FILL_SPELLING_BANK: Record<Grade, Array<{ prompt: string; answer: string; accepted: string[]; hint: string; explanation: string }>> = {
  1: [
    { prompt: 'Điền chữ c hoặc k vào chỗ trống: "...on cá"', answer: 'c', accepted: ['c', 'con cá'], hint: 'Đứng trước chữ o dùng c hay k?', explanation: 'Đứng trước nguyên âm o viết là c -> "con cá".' },
    { prompt: 'Điền chữ c hoặc k vào chỗ trống: "...ể chuyện"', answer: 'k', accepted: ['k', 'kể chuyện'], hint: 'Trước i, e, ê luôn viết k!', explanation: 'Đứng trước nguyên âm ê viết là k -> "kể chuyện".' },
    { prompt: 'Điền chữ g hoặc gh vào chỗ trống: "cái ...ế"', answer: 'gh', accepted: ['gh', 'ghế', 'cái ghế'], hint: 'Trước i, e, ê phải dùng g ghép (gh)!', explanation: 'Trước nguyên âm ê viết gh -> "cái ghế".' },
    { prompt: 'Điền chữ ng hoặc ngh vào chỗ trống: "con ...é"', answer: 'ngh', accepted: ['ngh', 'nghé', 'con nghé'], hint: 'Trước i, e, ê dùng ngờ ghép (ngh)!', explanation: 'Trước nguyên âm e viết ngh -> "con nghé".' },
  ],
  2: [
    { prompt: 'Điền ch hoặc tr vào chỗ trống: "cái ...ống trường"', answer: 'tr', accepted: ['tr', 'trống', 'trống trường'], hint: 'Tiếng trống vang tùng tùng dùng tr nặng.', explanation: 'Viết đúng là "trống trường" (tr).' },
    { prompt: 'Điền s hoặc x vào chỗ trống: "mùa ...uân"', answer: 'x', accepted: ['x', 'xuân', 'mùa xuân'], hint: 's không đứng trước vần có âm đệm uân.', explanation: 'Viết đúng là "mùa xuân" (x).' },
    { prompt: 'Điền l hoặc n vào chỗ trống: "học ...ớp Hai"', answer: 'l', accepted: ['l', 'lớp', 'lớp Hai'], hint: 'Đọc rõ: lớp học.', explanation: 'Viết đúng là "lớp Hai" (l).' },
    { prompt: 'Điền dấu câu thích hợp vào cuối câu hỏi: "Bạn có thích đọc sách không(...)"', answer: '?', accepted: ['?', 'dấu chấm hỏi'], hint: 'Câu dùng để hỏi kết thúc bằng dấu gì?', explanation: 'Câu hỏi kết thúc bằng dấu chấm hỏi (?).' },
  ],
  3: [
    { prompt: 'Điền từ so sánh (1 chữ) vào chỗ trống: "Mặt hồ phẳng lặng ... chiếc gương lớn."', answer: 'như', accepted: ['như', 'tựa', 'giống'], hint: 'Từ so sánh quen thuộc nhất gồm 3 chữ cái.', explanation: 'Dùng từ so sánh "như" (hoặc "tựa") để ví mặt hồ với chiếc gương.' },
    { prompt: 'Điền r, d hoặc gi vào chỗ trống: "chim hót ...íu ...ít"', answer: 'r', accepted: ['r', 'ríu rít'], hint: 'Từ tượng thanh tả tiếng chim dùng r.', explanation: 'Viết đúng chính tả là "ríu rít" (r).' },
    { prompt: 'Điền "nghỉ" hay "nghĩ" vào chỗ trống: "suy ... thật kĩ"', answer: 'nghĩ', accepted: ['nghĩ', 'suy nghĩ'], hint: 'Suy tư trong đầu dùng dấu ngã.', explanation: '"suy nghĩ" viết dấu ngã; còn "nghỉ ngơi / nghỉ hè" viết dấu hỏi.' },
    { prompt: 'Điền ch hoặc tr vào chỗ trống: "tính ...ung thực"', answer: 'tr', accepted: ['tr', 'trung', 'trung thực'], hint: 'Trung thực là ngay thẳng, không nói dối.', explanation: 'Viết đúng là "trung thực" (tr).' },
  ],
  4: [
    { prompt: 'Điền 1 động từ thích hợp: "Mặt trời ... lên từ phía đằng đông."', answer: 'mọc', accepted: ['mọc', 'nhô', 'lên'], hint: 'Hoạt động quen thuộc của mặt trời vào sáng sớm.', explanation: 'Động từ "mọc" (hoặc "nhô") diễn tả hoạt động của mặt trời buổi sớm.' },
    { prompt: 'Viết lại tên riêng địa lí cho đúng quy tắc viết hoa: "hà nội"', answer: 'Hà Nội', accepted: ['Hà Nội'], hint: 'Viết hoa chữ cái đầu của mỗi tiếng.', explanation: 'Tên riêng địa lí Việt Nam viết hoa chữ cái đầu của tất cả các tiếng: "Hà Nội".' },
    { prompt: 'Điền từ loại (Danh từ / Động từ / Tính từ): Từ "rực rỡ" là ...', answer: 'Tính từ', accepted: ['Tính từ', 'tính từ'], hint: 'Từ này chỉ đặc điểm màu sắc nổi bật.', explanation: '"rực rỡ" miêu tả đặc điểm màu sắc tươi sáng, là Tính từ.' },
    { prompt: 'Điền "chủ ngữ" hoặc "vị ngữ": Bộ phận trả lời câu hỏi "Ai? Con gì? Cái gì?" là ...', answer: 'Chủ ngữ', accepted: ['Chủ ngữ', 'chủ ngữ'], hint: 'Thành phần nêu đối tượng chính của câu.', explanation: 'Chủ ngữ là thành phần chính nêu người, vật thực hiện hoạt động hoặc có đặc điểm.' },
  ],
  5: [
    { prompt: 'Điền kết từ thích hợp: "Vì trời nắng đẹp ... chúng em đi dã ngoại."', answer: 'nên', accepted: ['nên'], hint: 'Cặp kết từ nguyên nhân – kết quả: Vì ... ?', explanation: 'Cặp kết từ chuẩn là "Vì ... nên ...".' },
    { prompt: 'Điền từ đồng nghĩa với "siêng năng" (gồm 2 tiếng bắt đầu bằng ch):', answer: 'chăm chỉ', accepted: ['chăm chỉ', 'chuyên cần'], hint: 'Từ quen thuộc khen học sinh chịu khó học tập.', explanation: '"chăm chỉ" (hoặc "chuyên cần") đồng nghĩa với "siêng năng".' },
    { prompt: 'Viết đúng tên riêng địa lí nước ngoài theo SGK: "xa ha ra"', answer: 'Xa-ha-ra', accepted: ['Xa-ha-ra'], hint: 'Viết hoa chữ đầu và nối các tiếng bằng dấu gạch nối.', explanation: 'Tên riêng nước ngoài phiên âm trực tiếp viết hoa chữ đầu mỗi bộ phận và có gạch nối: "Xa-ha-ra".' },
    { prompt: 'Từ "mắt" trong "quả na mở mắt" được dùng theo nghĩa gốc hay nghĩa chuyển?', answer: 'nghĩa chuyển', accepted: ['nghĩa chuyển', 'chuyển'], hint: 'Nghĩa gốc là cơ quan thị giác của người/động vật.', explanation: '"mắt" của quả na chỉ bộ phận giống hình con mắt -> dùng theo nghĩa chuyển.' },
  ],
};

function makeId(prefix: string, idx: number): string {
  return `${prefix}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
}

export function generateLessonQuestions(lesson: LessonItem, count = 8): ExerciseQuestion[] {
  const pack = buildLessonStudyPack(lesson);
  const questions: ExerciseQuestion[] = [];
  const seed = lesson.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) + Date.now();

  // 1. For Grade 1 Semester 1 (Học vần): Phonics-first questions!
  if (lesson.grade === 1 && lesson.semester === 1 && lesson.phonics && lesson.sampleWords) {
    const words = lesson.sampleWords;
    const phonics = lesson.phonics;
    const distractorPool = ['quả táo', 'con voi', 'mặt trăng', 'quyển sách', 'bông hoa', 'cánh diều', 'đồng hồ', 'bánh chưng', 'ngôi sao', 'xe đạp'];

    // Q1: Recognize word containing the lesson's phonics
    const targetWord = words[0] ?? 'ba';
    const targetSym = phonics[0] ?? 'a';
    const cleanSym = targetSym.toLowerCase().replace(/dấu\s+/g, '').split('/')[0];
    const wrongWords = shuffle(
      distractorPool.filter((w) => !w.toLowerCase().includes(cleanSym) && !words.includes(w)),
      seed,
    ).slice(0, 3);
    if (wrongWords.length === 3) {
      questions.push({
        id: makeId('hv', 1),
        lessonId: lesson.id,
        grade: 1,
        category: 'hoc-van',
        kind: 'mcq',
        prompt: `Trong các từ dưới đây, từ nào có chứa âm/vần "${targetSym}" trong ${lesson.lessonNumber}?`,
        audioText: `Trong các từ dưới đây, từ nào có chứa âm hoặc vần ${targetSym}?`,
        choices: shuffle([targetWord, ...wrongWords], seed + 1),
        answer: targetWord,
        hint: `Bé hãy nhìn kĩ các chữ cái tạo nên từ "${targetWord}" nhé!`,
        explanation: `Từ "${targetWord}" là từ ứng dụng chứa "${targetSym}" của ${lesson.lessonNumber}: ${lesson.title}.`,
      });
    }

    // Q2: Listen & pick word
    const listenWord = words[1] ?? words[0] ?? 'bà';
    const listenDistractors = shuffle(
      [...words.filter((w) => w !== listenWord), ...distractorPool.filter((w) => w !== listenWord)],
      seed + 2,
    ).slice(0, 3);
    questions.push({
      id: makeId('hv', 2),
      lessonId: lesson.id,
      grade: 1,
      category: 'hoc-van',
      kind: 'mcq',
      prompt: `Nhấn loa nghe Cô đọc rồi chọn đúng từ vừa nghe nhé!`,
      audioText: listenWord,
      choices: shuffle([listenWord, ...listenDistractors], seed + 3),
      answer: listenWord,
      hint: `Hãy lắng nghe kĩ âm đầu và dấu thanh của từ nhé!`,
      explanation: `Từ Cô vừa đọc là "${listenWord}".`,
    });

    // Q3: Reading comprehension directly on this Grade 1 T1 reading sentences!
    if (pack.comprehension) {
      questions.push({
        id: makeId('hv', 3),
        lessonId: lesson.id,
        grade: 1,
        category: 'doc-hieu',
        kind: 'mcq',
        prompt: pack.comprehension.question,
        passage: pack.readingPassage,
        audioText: pack.comprehension.question,
        choices: shuffle([...pack.comprehension.choices], seed + 5),
        answer: pack.comprehension.choices[0],
        hint: `Bé hãy đọc kĩ lại các câu trong bài đọc phía trên nhé!`,
        explanation: pack.comprehension.explanation,
      });
    } else {
      const w3 = words[Math.min(2, words.length - 1)] ?? targetWord;
      const otherPhonics = shuffle(['oa', 'uy', 'iêng', 'ươc', 'anh', 'ôn', 'êm', 'âu'].filter((p) => !phonics.includes(p)), seed + 4).slice(0, 3);
      questions.push({
        id: makeId('hv', 3),
        lessonId: lesson.id,
        grade: 1,
        category: 'hoc-van',
        kind: 'mcq',
        prompt: `Từ "${w3}" thuộc bài học về âm/vần nào sau đây?`,
        audioText: `Từ ${w3} thuộc bài học về âm hoặc vần nào?`,
        choices: shuffle([lesson.title, ...otherPhonics.map((p) => `Vần ${p}`)], seed + 5),
        answer: lesson.title,
        hint: `Nhìn lại tên bài học hôm nay: ${lesson.lessonNumber}.`,
        explanation: `Từ "${w3}" được luyện đọc trong ${lesson.lessonNumber}: ${lesson.title}.`,
      });
    }
  } else {
    // 1b. Concrete Reading Comprehension & Vocabulary tied directly to this lesson's reading passage!
    if (pack.comprehension) {
      questions.push({
        id: makeId('dh', 1),
        lessonId: lesson.id,
        grade: lesson.grade,
        category: 'doc-hieu',
        kind: 'mcq',
        prompt: pack.comprehension.question,
        passage: pack.readingPassage,
        audioText: pack.comprehension.question,
        choices: shuffle([...pack.comprehension.choices], seed + 1),
        answer: pack.comprehension.choices[0],
        hint: `Em hãy đọc kĩ lại bài đọc "${lesson.title}" ở khung phía trên nhé!`,
        explanation: pack.comprehension.explanation,
      });
    } else {
      const chapter = getChapterById(lesson.chapterId);
      const chapterClean = (chapter?.title ?? '').replace(/^Chủ điểm \d+:\s*/i, '');
      const otherThemes = shuffle(
        [
          'Mái ấm gia đình',
          'Thiên nhiên kì thú',
          'Cổng trường rộng mở',
          'Đất nước và con người',
          'Niềm vui sáng tạo',
          'Thế giới tuổi thơ',
          'Uống nước nhớ nguồn',
        ].filter((t) => t.toLowerCase() !== chapterClean.toLowerCase()),
        seed,
      ).slice(0, 3);

      questions.push({
        id: makeId('dh', 1),
        lessonId: lesson.id,
        grade: lesson.grade,
        category: 'doc-hieu',
        kind: 'mcq',
        prompt: `Bài học "${lesson.title}" (Tiếng Việt Lớp ${lesson.grade}) thuộc chủ điểm nào trong sách giáo khoa?`,
        passage: pack.readingPassage,
        audioText: `Bài học ${lesson.title} thuộc chủ điểm nào trong sách giáo khoa?`,
        choices: shuffle([chapterClean, ...otherThemes], seed + 1),
        answer: chapterClean,
        hint: `Chủ điểm chứa bài học xoay quanh đề tài "${chapterClean}".`,
        explanation: `"${lesson.title}" là ${lesson.lessonNumber} thuộc chủ điểm "${chapterClean}".`,
      });
    }

    if (pack.vocabList.length > 0) {
      const vocab = pack.vocabList[0];
      const wrongMeanings = shuffle(
        [
          'Làm việc vội vàng, thiếu cẩn thận và hay quên.',
          'Một đồ vật dùng để đo độ dài trong môn Toán.',
          'Một hiện tượng thời tiết mưa bão dữ dội ngoài biển khơi.',
          'Một loại quả có vị chua thường mọc trên núi cao.',
        ],
        seed + 2,
      ).slice(0, 3);
      questions.push({
        id: makeId('tv', 2),
        lessonId: lesson.id,
        grade: lesson.grade,
        category: 'tu-vung',
        kind: 'mcq',
        prompt: `Trong bài đọc "${lesson.title}", từ "${vocab.word}" có nghĩa là gì?`,
        audioText: `Trong bài đọc ${lesson.title}, từ ${vocab.word} có nghĩa là gì?`,
        choices: shuffle([vocab.meaning, ...wrongMeanings], seed + 3),
        answer: vocab.meaning,
        hint: `Đọc lại mục Giải nghĩa từ trong bài giảng "${lesson.title}" nhé!`,
        explanation: `"${vocab.word}" nghĩa là: ${vocab.meaning}`,
      });
    }
  }

  // 2. Targeted Spelling MCQ from SPELLING_BANKS matching lesson spellingFocus
  const focusLower = `${lesson.spellingFocus ?? ''} ${lesson.grammarFocus ?? ''} ${lesson.title}`.toLowerCase();
  const preferredSpelling = SPELLING_BANKS.filter((item) => {
    if (item.ruleKey === 'c-k' && (focusLower.includes('c/k') || focusLower.includes('k k'))) return true;
    if (item.ruleKey === 'g-gh' && (focusLower.includes('g/gh') || focusLower.includes('gh'))) return true;
    if (item.ruleKey === 'ng-ngh' && (focusLower.includes('ng/ngh') || focusLower.includes('ngh'))) return true;
    if (item.ruleKey === 'ch-tr' && focusLower.includes('ch/tr')) return true;
    if (item.ruleKey === 's-x' && focusLower.includes('s/x')) return true;
    if (item.ruleKey === 'l-n' && focusLower.includes('l/n')) return true;
    if (item.ruleKey === 'r-d-gi' && (focusLower.includes('r/d/gi') || focusLower.includes('d/gi'))) return true;
    if (item.ruleKey === 'hoi-nga' && (focusLower.includes('hỏi') || focusLower.includes('ngã'))) return true;
    if (item.ruleKey === 'viet-hoa' && (focusLower.includes('cơ quan') || focusLower.includes('địa lí') || focusLower.includes('tên người'))) return true;
    if (item.ruleKey === 'viet-hoa-nuoc-ngoai' && focusLower.includes('nước ngoài')) return true;
    return false;
  });

  const spellingPool = shuffle(preferredSpelling.length >= 2 ? preferredSpelling : SPELLING_BANKS, seed + 10);
  for (const sp of spellingPool.slice(0, 2)) {
    questions.push({
      id: makeId('ct', questions.length),
      lessonId: lesson.id,
      grade: lesson.grade,
      category: 'chinh-ta',
      kind: 'mcq',
      prompt: sp.prompt,
      audioText: sp.prompt,
      choices: shuffle(sp.options, seed + questions.length),
      answer: sp.answer,
      hint: sp.ruleTip,
      explanation: sp.explanation,
    });
  }

  // 3. Grammar MCQs matching Grade (for Grades 2-5) or additional spelling for Grade 1
  if (lesson.grade >= 2) {
    const gradeGrammar = GRAMMAR_BANKS.filter((g) => lesson.grade >= g.gradeMin && lesson.grade <= g.gradeMax);
    const prioritized = gradeGrammar.filter((g) => {
      const gf = (lesson.grammarFocus ?? '').toLowerCase();
      return (
        (g.topicKey.includes('danh') && (gf.includes('danh từ') || gf.includes('động từ') || gf.includes('tính từ'))) ||
        (g.topicKey.includes('nhan-hoa') && gf.includes('nhân')) ||
        (g.topicKey.includes('so-sanh') && gf.includes('so sánh')) ||
        (g.topicKey.includes('cn-vn') && (gf.includes('chủ ngữ') || gf.includes('vị ngữ') || gf.includes('thành phần chính'))) ||
        (g.topicKey.includes('trang-ngu') && gf.includes('trạng ngữ')) ||
        (g.topicKey.includes('dai-tu') && gf.includes('đại từ')) ||
        (g.topicKey.includes('da-nghia') && (gf.includes('đa nghĩa') || gf.includes('đồng nghĩa'))) ||
        (g.topicKey.includes('ket-tu') && gf.includes('kết từ')) ||
        (g.topicKey.includes('cau-ghep') && gf.includes('câu ghép')) ||
        (g.topicKey.includes('diep-ngu') && gf.includes('điệp')) ||
        (g.topicKey.includes('lien-ket') && gf.includes('liên kết'))
      );
    });
    const combinedGrammar = [
      ...prioritized,
      ...shuffle(gradeGrammar.filter((g) => !prioritized.includes(g)), seed + 20),
    ];

    for (const gm of combinedGrammar.slice(0, 2)) {
      questions.push({
        id: makeId('ltc', questions.length),
        lessonId: lesson.id,
        grade: lesson.grade,
        category: 'luyen-tu-cau',
        kind: 'mcq',
        prompt: gm.prompt,
        passage: gm.passage,
        audioText: gm.prompt,
        choices: shuffle(gm.choices, seed + questions.length + 5),
        answer: gm.answer,
        hint: gm.hint,
        explanation: gm.explanation,
      });
    }
  }

  // 4. Fill-in-the-blank question (interactive typing!)
  const fills = shuffle(FILL_SPELLING_BANK[lesson.grade], seed + 30);
  if (fills.length > 0) {
    const f = fills[0];
    questions.push({
      id: makeId('fill', questions.length),
      lessonId: lesson.id,
      grade: lesson.grade,
      category: 'chinh-ta',
      kind: 'fill',
      prompt: f.prompt,
      audioText: f.prompt,
      answer: f.answer,
      acceptedAnswers: f.accepted,
      hint: f.hint,
      explanation: f.explanation,
    });
  }

  // 5. Sentence-order interactive chip builder!
  const orders = shuffle(SENTENCE_BUILD_BANK[lesson.grade], seed + 40);
  if (orders.length > 0) {
    const o = orders[0];
    let chips = shuffle(o.words, seed + 41);
    if (chips.join(' ') === o.answer && chips.length > 1) {
      [chips[0], chips[1]] = [chips[1], chips[0]];
    }
    questions.push({
      id: makeId('ord', questions.length),
      lessonId: lesson.id,
      grade: lesson.grade,
      category: 'sap-xep-cau',
      kind: 'order',
      prompt: 'Chạm vào các thẻ từ theo đúng thứ tự để ghép thành câu văn hoàn chỉnh:',
      audioText: 'Hãy sắp xếp các thẻ từ sau thành câu văn hoàn chỉnh.',
      wordChips: chips,
      answer: o.answer,
      hint: o.hint,
      explanation: `Câu hoàn chỉnh đúng ngữ pháp là: "${o.answer}"`,
    });
  }

  // Top up to requested count cleanly if needed
  let extraIdx = 0;
  const fallbackSpelling = shuffle(SPELLING_BANKS, seed + 55);
  while (questions.length < count && extraIdx < fallbackSpelling.length) {
    const sp = fallbackSpelling[extraIdx++];
    if (questions.some((q) => q.prompt === sp.prompt)) continue;
    questions.push({
      id: makeId('extra', questions.length),
      lessonId: lesson.id,
      grade: lesson.grade,
      category: 'chinh-ta',
      kind: 'mcq',
      prompt: sp.prompt,
      audioText: sp.prompt,
      choices: shuffle(sp.options, seed + extraIdx),
      answer: sp.answer,
      hint: sp.ruleTip,
      explanation: sp.explanation,
    });
  }

  return questions.slice(0, count);
}

export function generateGradeExam(grade: Grade, totalQuestions = 15): ExerciseQuestion[] {
  const lessons = shuffle(getLessonsByGrade(grade), Date.now());
  const exam: ExerciseQuestion[] = [];
  const usedPrompts = new Set<string>();
  const usedAnswers = new Set<string>();

  for (const lesson of lessons) {
    if (exam.length >= totalQuestions) break;
    const batch = shuffle(generateLessonQuestions(lesson, 8), Date.now() + exam.length);
    for (const q of batch) {
      if (exam.length >= totalQuestions) break;
      const ansKey = `${q.category}:${normalizeVietnameseAnswer(q.answer)}`;
      if (usedPrompts.has(q.prompt) || usedAnswers.has(ansKey)) continue;
      usedPrompts.add(q.prompt);
      usedAnswers.add(ansKey);
      exam.push(q);
    }
  }
  return exam;
}

export function generateReviewFromLessons(lessonIds: string[], totalQuestions = 10): ExerciseQuestion[] {
  const uniqueIds = Array.from(new Set(lessonIds));
  const out: ExerciseQuestion[] = [];
  const seen = new Set<string>();
  const seenAns = new Set<string>();

  for (const id of uniqueIds) {
    const lesson = getLessonById(id);
    if (!lesson) continue;
    for (const q of generateLessonQuestions(lesson, 6)) {
      if (out.length >= totalQuestions) break;
      const ansKey = `${q.category}:${normalizeVietnameseAnswer(q.answer)}`;
      if (seen.has(q.prompt) || seenAns.has(ansKey)) continue;
      seen.add(q.prompt);
      seenAns.add(ansKey);
      out.push(q);
    }
  }
  return out;
}

export function normalizeVietnameseAnswer(s: string): string {
  return s
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .toLowerCase();
}

export function checkVietnameseAnswer(q: ExerciseQuestion, userInput: string): boolean {
  const normUser = normalizeVietnameseAnswer(userInput);
  if (!normUser) return false;
  if (normUser === normalizeVietnameseAnswer(q.answer)) return true;
  if (q.acceptedAnswers) {
    return q.acceptedAnswers.some((acc) => normalizeVietnameseAnswer(acc) === normUser);
  }
  return false;
}

export interface DictationWordDiff {
  expected: string;
  actual: string;
  correct: boolean;
}

export interface DictationGradeResult {
  accuracy: number;
  correctWords: number;
  totalWords: number;
  diffs: DictationWordDiff[];
  feedback: string;
}

function cleanDictationToken(w: string): string {
  return w.replace(/^["'“”‘’(]+|["'“”‘’),.!?;:)]+$/g, '').trim();
}

export function gradeDictation(expectedText: string, userText: string): DictationGradeResult {
  const expectedTokens = expectedText.trim().split(/\s+/).filter(Boolean);
  const actualTokens = userText.trim().split(/\s+/).filter(Boolean);

  const diffs: DictationWordDiff[] = expectedTokens.map((exp, i) => {
    const act = actualTokens[i] ?? '';
    const isOk =
      cleanDictationToken(exp).toLowerCase() === cleanDictationToken(act).toLowerCase() &&
      cleanDictationToken(act) !== '';
    return { expected: exp, actual: act, correct: isOk };
  });

  const correctWords = diffs.filter((d) => d.correct).length;
  const totalWords = Math.max(1, expectedTokens.length);
  const accuracy = Math.round((correctWords / totalWords) * 100);

  let feedback = 'Rất cố gắng! Em hãy xem lại các chữ màu đỏ và viết lại một lần nữa để nhớ chính tả nhé.';
  if (accuracy === 100) {
    feedback = 'Xuất sắc tuyệt đối! Em viết đúng 100% chính tả không sai một chữ nào!';
  } else if (accuracy >= 85) {
    feedback = 'Giỏi lắm! Em viết gần như chuẩn xác hoàn toàn, chỉ cần chú ý vài chữ nhỏ thôi nhé.';
  } else if (accuracy >= 65) {
    feedback = 'Khá tốt! Hãy nghe lại giọng đọc chậm và sửa lại những tiếng bị sai dấu thanh hoặc phụ âm đầu nhé.';
  }

  return { accuracy, correctWords, totalWords, diffs, feedback };
}
