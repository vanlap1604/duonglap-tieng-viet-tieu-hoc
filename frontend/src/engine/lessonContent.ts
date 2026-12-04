import { getChapterById } from '../data/curriculum';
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
  objectives: string[];
  phonicsCards: PhonicsCard[];
  readingTitle: string;
  readingPassage: string;
  readingAudioScript: string;
  vocabList: VocabItem[];
  discussionQuestions: string[];
  knowledgeRules: KnowledgeRule[];
  dictationTitle: string;
  dictationText: string;
  handwritingTargets: string[];
  essayGuide?: EssayGuideTemplate;
  owlTip: string;
}

// Curated original practice passages aligned with flagship lessons across Grades 1-5
const CURATED_PASSAGES: Record<string, { passage: string; vocab: VocabItem[]; dictation: string }> = {
  'tv1-t2-c1-b1': {
    passage:
      'Sáng nay, em khoác chiếc cặp mới tinh đến trường. Vào lớp Một, em có thêm nhiều bạn mới thật dễ thương. Cô giáo mỉm cười hiền hậu dạy chúng em đánh vần, tập đọc và viết từng nét chữ ngay ngắn. Mỗi ngày đến trường là một ngày thật vui!',
    vocab: [
      { word: 'mới tinh', meaning: 'Rất mới, chưa từng dùng qua.' },
      { word: 'hiền hậu', meaning: 'Hiền lành, dịu dàng và giàu lòng thương yêu.' },
      { word: 'ngay ngắn', meaning: 'Thẳng hàng, gọn gàng, đều đẹp.' },
    ],
    dictation: 'Em là học sinh lớp Một. Mỗi ngày đến trường, em học đọc, học viết và vui chơi cùng bạn bè.',
  },
  'tv2-t1-b01': {
    passage:
      'Ngày khai trường đã tới. Sau một mùa hè sôi nổi, em nay đã trở thành học sinh lớp Hai. Trong bộ đồng phục thơm mùi vải mới, em háo hức gặp lại cô giáo và các bạn thân quen. Em tự nhủ năm học này sẽ chăm đọc sách và rèn chữ thật đẹp.',
    vocab: [
      { word: 'khai trường', meaning: 'Ngày bắt đầu năm học mới.' },
      { word: 'háo hức', meaning: 'Rất vui mừng và mong chờ điều tốt đẹp sắp đến.' },
      { word: 'tự nhủ', meaning: 'Tự nói thầm với chính mình để nhắc nhở.' },
    ],
    dictation: 'Ngày khai trường thật rộn rã. Em đã là học sinh lớp Hai, em hứa sẽ chăm ngoan và học giỏi.',
  },
  'tv2-t2-b01': {
    passage:
      'Bốn mùa xuân, hạ, thu, đông mỗi mùa đều mang một vẻ đẹp riêng. Mùa xuân ấm áp gọi trăm hoa đua nở. Mùa hạ rực nắng cho trái ngọt đầy cành. Mùa thu dịu mát với vầng trăng rằm sáng tỏ. Mùa đông se lạnh để mầm cây ủ nhựa chờ ngày đâm chồi.',
    vocab: [
      { word: 'đua nở', meaning: 'Cùng nhau nở rộ rất nhiều và đẹp.' },
      { word: 'trăng rằm', meaning: 'Mặt trăng tròn vành vạnh vào ngày 15 âm lịch.' },
      { word: 'đâm chồi', meaning: 'Mọc ra những mầm lá non tươi mới.' },
    ],
    dictation: 'Mùa xuân hoa nở rực rỡ. Mùa hạ nắng vàng ươm. Mùa thu gió mát lành. Mùa đông ấm áp tình thân.',
  },
  'tv3-t1-b01': {
    passage:
      'Sau ba tháng nghỉ hè, sân trường lại rộn ràng tiếng cười nói trong ngày gặp lại. Các bạn nhỏ tíu tít kể cho nhau nghe bao trải nghiệm thú vị: bạn thì về quê thả diều cùng ông ngoại, bạn lại lần đầu đi biển ngắm bình minh. Ai nấy đều hân hoan bước vào năm học lớp Ba.',
    vocab: [
      { word: 'tíu tít', meaning: 'Nói chuyện vui vẻ, liên tiếp không ngớt.' },
      { word: 'trải nghiệm', meaning: 'Những việc đã tự mình tham gia và cảm nhận.' },
      { word: 'hân hoan', meaning: 'Rất phấn khởi, vui mừng.' },
    ],
    dictation: 'Ngày gặp lại sau kì nghỉ hè, bạn bè tíu tít trò chuyện dưới tán phượng xanh mát của sân trường.',
  },
  'tv4-t1-b01': {
    passage:
      'Mỗi người chúng ta đều có một nét riêng làm nên điều kì diệu của cuộc sống. Có bạn hát hay như chim sơn ca, có bạn vẽ đẹp tựa hoạ sĩ nhí, lại có bạn tính nhẩm rất nhanh hoặc luôn sẵn lòng giúp đỡ mọi người. Biết trân trọng điểm mạnh của bản thân và tôn trọng sự khác biệt của bạn bè giúp tập thể lớp thêm gắn kết.',
    vocab: [
      { word: 'kì diệu', meaning: 'Lạ lùng và đẹp đẽ đến mức khiến ai cũng ngạc nhiên, thích thú.' },
      { word: 'trân trọng', meaning: 'Coi trọng, nâng niu và gìn giữ.' },
      { word: 'gắn kết', meaning: 'Gắn bó bền chặt với nhau như một khối thống nhất.' },
    ],
    dictation: 'Mỗi người một vẻ tạo nên bức tranh muôn màu của lớp học. Tôn trọng sự khác biệt giúp tình bạn thêm bền chặt.',
  },
  'tv4-t2-b09': {
    passage:
      'Truyền thuyết Con Rồng cháu Tiên kể về nguồn cội thiêng liêng của dân tộc Việt Nam. Năm mươi người con theo cha xuống biển khai phá vùng duyên hải, năm mươi người con theo mẹ lên non dựng xây bản làng. Dù ở miền xuôi hay miền ngược, người Việt Nam đều chung một dòng máu Lạc Hồng, luôn đoàn kết và đùm bọc nhau.',
    vocab: [
      { word: 'nguồn cội', meaning: 'Gốc rễ, tổ tiên sinh ra dòng giống dân tộc.' },
      { word: 'duyên hải', meaning: 'Vùng đất nằm ven bờ biển.' },
      { word: 'đùm bọc', meaning: 'Yêu thương, che chở và giúp đỡ lẫn nhau.' },
    ],
    dictation: 'Dân tộc Việt Nam cùng chung nguồn cội Con Rồng cháu Tiên, luôn yêu thương và đoàn kết bên nhau.',
  },
  'tv5-t1-b01': {
    passage:
      'Gió không có hình dáng nhưng lại mang theo biết bao thanh âm diệu kì của tuổi thơ. Lúc gió lướt qua rặng tre đầu làng, tiếng lá xào xạc như bản nhạc êm đềm. Khi gió thổi qua cánh diều sáo trên triền đê, thanh âm vi vu ngân vang khắp bầu trời chiều. Lắng nghe tiếng gió, ta như nghe được hơi thở ngọt lành của quê hương.',
    vocab: [
      { word: 'thanh âm', meaning: 'Âm thanh vang lên trong trẻo, giàu sức gợi.' },
      { word: 'xào xạc', meaning: 'Tiếng lá cây chạm vào nhau nhẹ nhàng khi có gió thổi.' },
      { word: 'ngân vang', meaning: 'Âm thanh vang xa và kéo dài trầm bổng.' },
    ],
    dictation: 'Gió lướt qua rặng tre tạo nên tiếng xào xạc êm dịu, mang theo hơi thở trong lành của cánh đồng quê hương.',
  },
  'tv5-t2-b03': {
    passage:
      'Hạt gạo trắng ngần trên mâm cơm hằng ngày kết tinh từ phù sa màu mỡ, nước sông mát lành và bao giọt mồ hôi cần cù của người nông dân. Từ lúc gieo mạ xanh non đến ngày lúa trĩu bông vàng rực, mỗi hạt gạo đều chứa đựng tình yêu quê hương và công sức nhọc nhằn. Vì thế, chúng em luôn biết quý trọng từng hạt cơm mỗi bữa.',
    vocab: [
      { word: 'kết tinh', meaning: 'Hội tụ những điều tinh túy, tốt đẹp nhất lại thành một.' },
      { word: 'phù sa', meaning: 'Đất cát mịn giàu dinh dưỡng do nước sông bồi đắp.' },
      { word: 'trĩu bông', meaning: 'Bông lúa nặng hạt, cong rủ xuống báo hiệu mùa bội thu.' },
    ],
    dictation: 'Hạt gạo làng ta có vị phù sa của sông quê và công sức sớm hôm cần cù của người nông dân Việt Nam.',
  },
};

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

function buildGeneratedPassage(lesson: LessonItem, chapterTitle: string): { passage: string; vocab: VocabItem[]; dictation: string } {
  const curated = CURATED_PASSAGES[lesson.id];
  if (curated) return curated;

  if (lesson.grade === 1 && lesson.semester === 1) {
    const words = lesson.sampleWords ?? ['ba', 'bà', 'cá', 'nhà'];
    const joined = words.join(', ');
    return {
      passage: `Hôm nay bé học ${lesson.lessonNumber}: "${lesson.title}". Chúng mình cùng luyện đọc các từ ứng dụng: ${joined}. Bé hãy đọc thật to, rõ ràng từng tiếng rồi tập đọc trơn cả câu: "Bé chăm chỉ tập đọc và viết chữ thật đẹp mỗi ngày."`,
      vocab: words.slice(0, 3).map((w) => ({
        word: w,
        meaning: `Từ ứng dụng chứa âm/vần bài "${lesson.title}", bé hãy đánh vần và đọc trơn nhé!`,
      })),
      dictation: `${words.slice(0, 4).join(', ')}. Bé chăm ngoan học giỏi.`,
    };
  }

  const theme = chapterTitle.replace(/^Chủ điểm \d+:\s*/i, '');
  if (lesson.grade === 1 && lesson.semester === 2) {
    const words = lesson.sampleWords ?? ['vui vẻ', 'chăm chỉ', 'yêu thương'];
    return {
      passage: `Bài học "${lesson.title}" thuộc chủ điểm "${theme}" mang đến cho em nhiều điều gần gũi và thú vị. Trong bài, chúng mình gặp các từ ngữ hay như: ${words.join(', ')}. Khi đọc, em nhớ ngắt hơi nhẹ ở dấu phẩy, nghỉ hơi ở dấu chấm và đọc với giọng tự nhiên, rõ ràng nhé!`,
      vocab: words.slice(0, 3).map((w) => ({
        word: w,
        meaning: `Từ ngữ trọng tâm giúp em hiểu rõ nội dung bài "${lesson.title}".`,
      })),
      dictation: `Em rất thích bài đọc ${lesson.title}. Em luôn ${words[0] ?? 'chăm ngoan'} và ${words[1] ?? 'học giỏi'}.`,
    };
  }

  if (lesson.grade === 2) {
    return {
      passage: `Trong chủ điểm "${theme}", bài đọc "${lesson.title}" gợi lên những hình ảnh thật trong sáng và gần gũi với tuổi thơ lớp Hai. Từng câu văn giàu tình cảm giúp em biết yêu quý gia đình, bạn bè, thầy cô và thiên nhiên quanh mình. Sau khi đọc trơn toàn bài, em hãy luyện trả lời câu hỏi, rèn chữ viết hoa "${lesson.writingChar || 'A'}" và viết đoạn văn ngắn thật mạch lạc nhé!`,
      vocab: [
        { word: 'đọc trơn', meaning: 'Đọc liền mạch cả tiếng, cả câu rõ ràng, không đánh vần nhẩm.' },
        { word: 'mạch lạc', meaning: 'Các câu văn sắp xếp theo trình tự rõ ràng, dễ hiểu.' },
        { word: 'ngắt nghỉ', meaning: 'Dừng nhịp ngắn ở dấu phẩy và dừng dài hơn ở dấu chấm.' },
      ],
      dictation: `Bài học ${lesson.title} giúp em thêm yêu ${theme.toLowerCase()}. Em luôn chăm chỉ đọc sách và rèn chữ viết sạch đẹp.`,
    };
  }

  if (lesson.grade === 3) {
    return {
      passage: `Bài "${lesson.title}" nằm trong chủ điểm "${theme}" của sách Tiếng Việt lớp 3. Qua câu chuyện giàu ý nghĩa, em không chỉ luyện đọc diễn cảm mà còn mở rộng vốn từ và rèn kĩ năng sử dụng các kiểu câu, dấu câu chính xác. ${lesson.grammarFocus ? `Trọng tâm luyện từ và câu của bài là: ${lesson.grammarFocus}.` : ''} Em hãy đọc kĩ từng đoạn để cảm nhận trọn vẹn thông điệp đẹp đẽ của bài học!`,
      vocab: [
        { word: 'diễn cảm', meaning: 'Đọc thể hiện đúng cảm xúc, giọng điệu của nhân vật và tác giả.' },
        { word: 'thông điệp', meaning: 'Ý nghĩa, bài học tốt đẹp mà bài văn muốn gửi gắm.' },
        { word: 'vốn từ', meaning: 'Kho từ ngữ phong phú mà em hiểu nghĩa và biết vận dụng.' },
      ],
      dictation: `Qua bài ${lesson.title}, em hiểu thêm nhiều điều bổ ích về ${theme.toLowerCase()}. Em biết đặt câu đúng dấu câu và viết đoạn văn sinh động.`,
    };
  }

  if (lesson.grade === 4) {
    return {
      passage: `Chủ điểm "${theme}" mở ra những bài học sâu sắc qua bài "${lesson.title}" (SGK Tiếng Việt 4 — Kết nối tri thức). Văn bản bồi đắp cho em khả năng cảm thụ chi tiết nghệ thuật, nhận diện từ loại và cấu tạo câu chuẩn xác. ${lesson.grammarFocus ? `Kiến thức ngôn ngữ nổi bật: ${lesson.grammarFocus}.` : ''} ${lesson.writingFocus ? `Về kĩ năng viết, em thực hành: ${lesson.writingFocus}.` : ''}`,
      vocab: [
        { word: 'cảm thụ', meaning: 'Cảm nhận sâu sắc cái hay, cái đẹp của ngôn từ và hình ảnh.' },
        { word: 'chi tiết nghệ thuật', meaning: 'Hình ảnh, hành động, lời nói tiêu biểu làm nổi bật ý nghĩa câu chuyện.' },
        { word: 'dàn ý', meaning: 'Khung các ý chính (Mở bài, Thân bài, Kết bài) sắp xếp trước khi viết.' },
      ],
      dictation: `Bài đọc ${lesson.title} mang đến bài học nhân văn sâu sắc trong chủ điểm ${theme}. Em rèn luyện cách dùng từ chọn lọc và viết câu đúng ngữ pháp.`,
    };
  }

  // Grade 5
  return {
    passage: `Trong hành trình chinh phục Tiếng Việt lớp 5, bài "${lesson.title}" thuộc chủ điểm "${theme}" giúp em nâng cao tư duy đọc hiểu, cảm nhận vẻ đẹp của quê hương, con người và thế giới quanh ta. ${lesson.grammarFocus ? `Em cần nắm vững trọng tâm ngữ pháp: ${lesson.grammarFocus}.` : ''} ${lesson.writingFocus ? `Đồng thời vận dụng linh hoạt vào bài viết: ${lesson.writingFocus}.` : ''} Hãy đọc diễn cảm và ghi nhớ những từ ngữ giàu sức gợi nhé!`,
    vocab: [
      { word: 'giàu sức gợi', meaning: 'Từ ngữ gợi lên hình ảnh, âm thanh và cảm xúc sống động trong tâm trí người đọc.' },
      { word: 'liên kết câu', meaning: 'Sự kết nối chặt chẽ về nội dung và hình thức giữa các câu trong đoạn văn.' },
      { word: 'lập luận', meaning: 'Cách đưa ra lí lẽ và dẫn chứng rõ ràng để thuyết phục người đọc.' },
    ],
    dictation: `Bài học ${lesson.title} khơi dậy niềm tự hào và tình yêu với ${theme.toLowerCase()}. Mỗi câu văn trong sáng, liên kết chặt chẽ giúp bài viết thêm thuyết phục.`,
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

export function buildLessonStudyPack(lesson: LessonItem): LessonStudyPack {
  const chapter = getChapterById(lesson.chapterId);
  const chapterTitle = chapter?.title ?? `Tiếng Việt Lớp ${lesson.grade}`;

  const phonicsCards: PhonicsCard[] =
    lesson.phonics && lesson.phonics.length > 0
      ? lesson.phonics.map((sym) => buildPhonicsBreakdown(sym, lesson.sampleWords ?? []))
      : [];

  const { passage, vocab, dictation } = buildGeneratedPassage(lesson, chapterTitle);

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

  const discussionQuestions =
    lesson.grade === 1 && lesson.semester === 1
      ? [
          `Em hãy tìm thêm 2 tiếng ngoài bài có chứa âm/vần "${(lesson.phonics ?? [lesson.title])[0]}" nhé!`,
          `Em hãy đọc to từng từ ứng dụng: ${(lesson.sampleWords ?? []).join(', ')}.`,
        ]
      : [
          `Qua bài "${lesson.title}", em ấn tượng nhất với chi tiết hoặc hình ảnh nào? Vì sao?`,
          `Em rút ra được bài học hoặc cảm xúc gì gắn với chủ điểm "${chapterTitle.replace(/^Chủ điểm \d+:\s*/i, '')}"?`,
        ];

  const owlTip =
    lesson.grade === 1
      ? 'Mẹo của Cô Cú Mèo: Bé hãy nhấn nút Nghe đọc mẫu 2 lần, chỉ tay theo từng tiếng rồi đọc to theo cô. Sau đó nhờ bố mẹ in phiếu ô li A4 để bé tập viết bằng bút chì nhé!'
      : lesson.grade <= 3
        ? 'Mẹo của Cô Cú Mèo: Khi nghe – viết chính tả, hãy đọc nhẩm lại từng câu để kiểm tra dấu hỏi/ngã, ch/tr, s/x, l/n nhé!'
        : 'Mẹo của Cô Cú Mèo: Để bài văn hay hơn, hãy lập dàn ý 3 phần rõ ràng và dùng ít nhất 1 hình ảnh so sánh hoặc nhân hoá!';

  // Build expressive, warmly paced audio script so letters like "A a" or "E e, Ê ê"
  // are never rushed together and storytelling passages breathe naturally.
  let readingAudioScript: string;
  if (lesson.grade === 1 && lesson.semester === 1) {
    const words = lesson.sampleWords ?? [];
    const wordRoll = words.map((w) => `${w}.`).join(' || ');
    readingAudioScript = `Chào con yêu! || Hôm nay cô trò mình cùng học ${lesson.lessonNumber}: ${lesson.title}. || Con hãy lắng nghe và đọc to từng tiếng theo cô nhé: || ${wordRoll} || Giỏi lắm! Con hãy đọc lại thêm một lần thật rõ ràng nhé!`;
  } else {
    readingAudioScript = `Xin mời các em cùng lắng nghe bài học: ${lesson.lessonNumber}, ${lesson.title}. || ${passage}`;
  }

  return {
    lesson,
    chapterTitle,
    objectives,
    phonicsCards,
    readingTitle: lesson.readingTitle || `${lesson.lessonNumber}: ${lesson.title}`,
    readingPassage: passage,
    readingAudioScript,
    vocabList: vocab,
    discussionQuestions,
    knowledgeRules,
    dictationTitle: `Chính tả Nghe – Viết: ${lesson.title}`,
    dictationText: dictation,
    handwritingTargets,
    essayGuide: matchEssayGuide(lesson),
    owlTip,
  };
}
