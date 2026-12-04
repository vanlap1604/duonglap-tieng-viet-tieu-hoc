import type { Grade } from '../types/vietnamese';

export interface SpellingPairItem {
  ruleKey: string;
  ruleTitle: string;
  ruleTip: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface GrammarQuestionBankItem {
  topicKey: string;
  gradeMin: Grade;
  gradeMax: Grade;
  ruleTitle: string;
  ruleSummary: string;
  prompt: string;
  passage?: string;
  choices: string[];
  answer: string;
  hint: string;
  explanation: string;
}

export interface EssayGuideTemplate {
  key: string;
  gradeMin: Grade;
  gradeMax: Grade;
  title: string;
  samplePrompt: string;
  openingTips: string[];
  bodyTips: string[];
  closingTips: string[];
  wordBank: string[];
  sampleParagraph: string;
}

export const SPELLING_BANKS: SpellingPairItem[] = [
  // c / k
  {
    ruleKey: 'c-k',
    ruleTitle: 'Quy tắc chính tả c / k',
    ruleTip: 'Âm /k/ đứng trước i, e, ê viết là k; đứng trước các âm còn lại viết là c.',
    prompt: 'Điền c hay k vào chỗ trống: "...ể chuyện"',
    options: ['kể chuyện', 'cể chuyện', 'qể chuyện', 'khể chuyện'],
    answer: 'kể chuyện',
    explanation: 'Đứng trước nguyên âm ê nên ta viết là k: "kể chuyện".',
  },
  {
    ruleKey: 'c-k',
    ruleTitle: 'Quy tắc chính tả c / k',
    ruleTip: 'Âm /k/ đứng trước i, e, ê viết là k; đứng trước các âm còn lại viết là c.',
    prompt: 'Từ nào dưới đây viết ĐÚNG chính tả?',
    options: ['con kiến', 'kon kiến', 'con ciến', 'kon ciến'],
    answer: 'con kiến',
    explanation: '"con" đứng trước o nên viết c; "kiến" đứng trước iê nên viết k.',
  },
  {
    ruleKey: 'c-k',
    ruleTitle: 'Quy tắc chính tả c / k',
    ruleTip: 'Âm /k/ đứng trước i, e, ê viết là k; đứng trước các âm còn lại viết là c.',
    prompt: 'Điền từ đúng để hoàn thành câu: "Bé vẽ ...ẻ vở thật ngay ngắn."',
    options: ['kẻ vở', 'cẻ vở', 'kể vở', 'cẽ vở'],
    answer: 'kẻ vở',
    explanation: 'Đứng trước nguyên âm e phải viết k: "kẻ vở".',
  },
  // g / gh
  {
    ruleKey: 'g-gh',
    ruleTitle: 'Quy tắc chính tả g / gh',
    ruleTip: 'gh chỉ đi với i, e, ê; còn g đi với các nguyên âm còn lại (a, ă, â, o, ô, ơ, u, ư).',
    prompt: 'Chọn từ viết ĐÚNG chính tả:',
    options: ['ghế gỗ', 'gế gỗ', 'ghế ghỗ', 'gế ghỗ'],
    answer: 'ghế gỗ',
    explanation: 'Trước ê viết gh ("ghế"), trước ô viết g ("gỗ").',
  },
  {
    ruleKey: 'g-gh',
    ruleTitle: 'Quy tắc chính tả g / gh',
    ruleTip: 'gh chỉ đi với i, e, ê; còn g đi với các nguyên âm còn lại.',
    prompt: 'Chọn từ đúng điền vào chỗ trống: "Em ... chép bài cẩn thận."',
    options: ['ghi', 'gi', 'gì', 'ghy'],
    answer: 'ghi',
    explanation: 'Trước nguyên âm i ta viết gh -> "ghi chép".',
  },
  {
    ruleKey: 'g-gh',
    ruleTitle: 'Quy tắc chính tả g / gh',
    ruleTip: 'gh chỉ đi với i, e, ê; còn g đi với các nguyên âm còn lại.',
    prompt: 'Từ nào viết SAI chính tả?',
    options: ['con ghà', 'con ghẹ', 'ghi nhớ', 'gọn gàng'],
    answer: 'con ghà',
    explanation: 'Trước nguyên âm a chỉ viết g đơn, đúng phải là "con gà".',
  },
  // ng / ngh
  {
    ruleKey: 'ng-ngh',
    ruleTitle: 'Quy tắc chính tả ng / ngh',
    ruleTip: 'ngh chỉ đi với i, e, ê; còn ng đi với các nguyên âm còn lại.',
    prompt: 'Chọn từ viết ĐÚNG chính tả:',
    options: ['nghe nhạc', 'nge nhạc', 'nghĩ ngơi', 'nghi ngơi'],
    answer: 'nghe nhạc',
    explanation: 'Đứng trước e viết ngh -> "nghe nhạc" (chú ý "nghỉ ngơi" mang dấu hỏi).',
  },
  {
    ruleKey: 'ng-ngh',
    ruleTitle: 'Quy tắc chính tả ng / ngh',
    ruleTip: 'ngh chỉ đi với i, e, ê; còn ng đi với các nguyên âm còn lại.',
    prompt: 'Chọn cặp từ viết ĐÚNG chính tả:',
    options: ['nghề nghiệp – ngô khoai', 'ngề ngiệp – ngô khoai', 'nghề nghiệp – nghô khoai', 'ngề nghiệp – ngô khoai'],
    answer: 'nghề nghiệp – ngô khoai',
    explanation: 'Trước ê, iê viết ngh ("nghề nghiệp"); trước ô viết ng ("ngô khoai").',
  },
  // ch / tr
  {
    ruleKey: 'ch-tr',
    ruleTitle: 'Phân biệt âm đầu ch / tr',
    ruleTip: 'Chú ý nghĩa của từ và nhóm từ chỉ quan hệ gia đình (cha, chú, chị, cháu dùng ch), đồ vật quen thuộc thường dùng ch.',
    prompt: 'Chọn từ viết ĐÚNG chính tả: "...ống trường vang lên báo giờ vào lớp."',
    options: ['Trống trường', 'Chống trường', 'Trống chường', 'Chống chường'],
    answer: 'Trống trường',
    explanation: '"Trống trường" viết bằng tr ở cả hai tiếng.',
  },
  {
    ruleKey: 'ch-tr',
    ruleTitle: 'Phân biệt âm đầu ch / tr',
    ruleTip: 'Phân biệt nghĩa: "chăm chỉ" (siêng năng) khác "trăm" (số 100); "tre" (cây tre) khác "che" (che chở).',
    prompt: 'Điền từ đúng vào câu: "Bóng cây ...e xanh mát ...e nắng cho sân trường."',
    options: ['tre – che', 'che – tre', 'tre – tre', 'che – che'],
    answer: 'tre – che',
    explanation: 'Cây tre viết "tre", động tác che nắng viết "che".',
  },
  {
    ruleKey: 'ch-tr',
    ruleTitle: 'Phân biệt âm đầu ch / tr',
    ruleTip: 'Ghi nhớ từ vựng có tr/ch hay gặp trong bài đọc.',
    prompt: 'Từ nào viết ĐÚNG chính tả?',
    options: ['chăm chỉ, trung thực', 'trăm chỉ, chung thực', 'chăm chỉ, chung thực', 'trăm chỉ, trung thực'],
    answer: 'chăm chỉ, trung thực',
    explanation: '"chăm chỉ" viết ch, "trung thực" viết tr.',
  },
  // s / x
  {
    ruleKey: 's-x',
    ruleTitle: 'Phân biệt âm đầu s / x',
    ruleTip: 's không đi với các vần có âm đệm oa, oe, uê, uy (trừ soát, soạt, suất, soạn).',
    prompt: 'Chọn câu viết ĐÚNG chính tả:',
    options: ['Mùa xuân cây cối đâm chồi nảy lộc.', 'Mùa suân cây cối đâm chồi nảy lộc.', 'Mùa xuân cây cối đâm trồi nảy lộc.', 'Mùa suân cây cối đâm chồi nảy nộc.'],
    answer: 'Mùa xuân cây cối đâm chồi nảy lộc.',
    explanation: 'Vần uân đi với x -> "mùa xuân"; "đâm chồi nảy lộc" viết ch và l.',
  },
  {
    ruleKey: 's-x',
    ruleTitle: 'Phân biệt âm đầu s / x',
    ruleTip: 'Phân biệt: "xinh đẹp" (x), "sáng sớm" (s), "dòng sông" (s), "xanh biếc" (x).',
    prompt: 'Điền s hoặc x vào chỗ trống: "Ánh nắng ...áng sớm chiếu xuống dòng ...ông ...anh biếc."',
    options: ['s – s – x', 'x – s – x', 's – x – x', 'x – x – s'],
    answer: 's – s – x',
    explanation: 'Viết đúng là: "sáng sớm", "dòng sông", "xanh biếc".',
  },
  // l / n
  {
    ruleKey: 'l-n',
    ruleTitle: 'Phân biệt âm đầu l / n',
    ruleTip: 'Âm n không đi với vần có âm đệm (oa, oe, uê, uy trừ "noãn"). Luôn đọc rõ khi viết.',
    prompt: 'Chọn cụm từ viết ĐÚNG chính tả:',
    options: ['lung linh ánh nắng', 'nung ninh ánh lắng', 'lung ninh ánh nắng', 'nung linh ánh nắng'],
    answer: 'lung linh ánh nắng',
    explanation: '"lung linh" viết l; "ánh nắng" viết n.',
  },
  {
    ruleKey: 'l-n',
    ruleTitle: 'Phân biệt âm đầu l / n',
    ruleTip: 'Phân biệt nghĩa: "nấu cơm" (n), "lâu năm" (l), "nâng niu" (n), "long lanh" (l).',
    prompt: 'Từ nào dưới đây viết SAI chính tả?',
    options: ['núa chín vàng', 'lúa chín vàng', 'nắng ban mai', 'lòng nhân hậu'],
    answer: 'núa chín vàng',
    explanation: 'Đúng phải là "lúa chín vàng" (viết bằng l).',
  },
  // r / d / gi
  {
    ruleKey: 'r-d-gi',
    ruleTitle: 'Phân biệt âm đầu r / d / gi',
    ruleTip: 'r thường đi với từ tượng thanh, tả tiếng động (ríu rít, rì rào, róc rách). gi không đi với âm đệm.',
    prompt: 'Chọn từ thích hợp điền vào chỗ trống: "Suối chảy ... và chim hót ... trên cành."',
    options: ['róc rách – ríu rít', 'gióc giách – díu dít', 'dóc dách – ríu rít', 'róc rách – giíu giít'],
    answer: 'róc rách – ríu rít',
    explanation: 'Từ láy tả âm thanh suối chảy và chim hót dùng r: "róc rách", "ríu rít".',
  },
  {
    ruleKey: 'r-d-gi',
    ruleTitle: 'Phân biệt âm đầu r / d / gi',
    ruleTip: 'Phân biệt nghĩa: "dịu dàng" (d), "gia đình" (gi), "rực rỡ" (r).',
    prompt: 'Nhóm từ nào viết ĐÚNG chính tả cả 3 từ?',
    options: ['gia đình, dịu dàng, rực rỡ', 'da đình, dịu dàng, rực rỡ', 'gia đình, giịu dàng, rực rỡ', 'gia đình, dịu dàng, dực dỡ'],
    answer: 'gia đình, dịu dàng, rực rỡ',
    explanation: 'Cả ba từ "gia đình", "dịu dàng", "rực rỡ" đều viết đúng chuẩn chính tả.',
  },
  // dấu hỏi / dấu ngã
  {
    ruleKey: 'hoi-nga',
    ruleTitle: 'Phân biệt dấu hỏi / dấu ngã',
    ruleTip: 'Mẹo từ láy "Mình Nên Nhớ Viết Dấu Ngã" (m, n, nh, v, d, ng, l thường đi với dấu ngã ở từ Hán-Việt: mĩ, nỗ, nhẫn, vĩ, dũng, ngôn, lễ).',
    prompt: 'Chọn từ viết ĐÚNG chính tả:',
    options: ['dũng cảm, chăm chỉ, nghỉ ngơi', 'dủng cảm, chăm chỉ, nghĩ ngơi', 'dũng cảm, chăm chĩ, nghỉ ngơi', 'dủng cảm, chăm chĩ, nghỉ ngơi'],
    answer: 'dũng cảm, chăm chỉ, nghỉ ngơi',
    explanation: '"dũng cảm" (dấu ngã), "chăm chỉ" (dấu hỏi), "nghỉ ngơi" (dấu hỏi).',
  },
  {
    ruleKey: 'hoi-nga',
    ruleTitle: 'Phân biệt dấu hỏi / dấu ngã',
    ruleTip: 'Phân biệt nghĩa: "nghỉ hè" (hỏi: tạm dừng) khác "suy nghĩ" (ngã: tư duy).',
    prompt: 'Điền từ đúng: "Mùa hè em được ... học và hay ... về những chuyến đi."',
    options: ['nghỉ – nghĩ', 'nghĩ – nghỉ', 'nghỉ – nghỉ', 'nghĩ – nghĩ'],
    answer: 'nghỉ – nghĩ',
    explanation: '"nghỉ học" dùng dấu hỏi; "suy nghĩ / nghĩ về" dùng dấu ngã.',
  },
  // vần an/ang, ân/âng, iên/iêng, uôn/uông, ac/at
  {
    ruleKey: 'van-cuoi',
    ruleTitle: 'Phân biệt vần kết thúc n/ng, c/t',
    ruleTip: 'Phát âm rõ âm cuối lưỡi (n, t) khác với âm cuối gốc lưỡi mở rộng (ng, c).',
    prompt: 'Chọn cặp từ viết ĐÚNG chính tả:',
    options: ['cánh đồng vàng – bàn tay chăm chỉ', 'cánh đồng vàn – bàng tay chăm chỉ', 'cánh đồng vàng – bàng tay chăm chỉ', 'cánh đồng vàn – bàn tay chăm chỉ'],
    answer: 'cánh đồng vàng – bàn tay chăm chỉ',
    explanation: 'Màu vàng viết "vàng" (vần ang); bàn tay viết "bàn" (vần an).',
  },
  {
    ruleKey: 'van-cuoi',
    ruleTitle: 'Phân biệt vần kết thúc n/ng, c/t',
    ruleTip: 'Phân biệt: "bát cơm" (at) và "bác sĩ" (ac); "tiếng hát" (at) và "bản nhạc" (ac).',
    prompt: 'Điền từ đúng vào câu: "Tiếng ... ngân vang trong không gian thật ... lành."',
    options: ['hát – mát', 'hác – mác', 'hát – mác', 'hác – mát'],
    answer: 'hát – mát',
    explanation: '"tiếng hát" và "mát lành" đều dùng vần at.',
  },
  {
    ruleKey: 'viet-hoa',
    ruleTitle: 'Quy tắc viết hoa tên người, tên địa lí, cơ quan',
    ruleTip: 'Tên người, tên địa lí Việt Nam viết hoa chữ cái đầu của mọi tiếng. Tên cơ quan, tổ chức viết hoa chữ cái đầu mỗi bộ phận tạo thành tên.',
    prompt: 'Cách viết tên cơ quan, tổ chức nào ĐÚNG quy tắc chính tả?',
    options: ['Trường Tiểu học Chu Văn An', 'Trường tiểu học Chu Văn An', 'trường Tiểu học Chu Văn An', 'Trường Tiểu Học Chu Văn An'],
    answer: 'Trường Tiểu học Chu Văn An',
    explanation: 'Viết hoa chữ cái đầu mỗi bộ phận: "Trường", "Tiểu học", và tên riêng "Chu Văn An".',
  },
  {
    ruleKey: 'viet-hoa-nuoc-ngoai',
    ruleTitle: 'Viết hoa tên người, tên địa lí nước ngoài',
    ruleTip: 'Phiên âm trực tiếp: viết hoa chữ cái đầu mỗi bộ phận, giữa các tiếng trong cùng bộ phận có dấu gạch nối (ví dụ: Xa-ha-ra, Mát-xơ-va, Bét-tô-ven).',
    prompt: 'Cách viết tên riêng địa lí nước ngoài nào ĐÚNG chuẩn SGK?',
    options: ['Mát-xơ-va, Xa-ha-ra', 'Mát-Xơ-Va, Xa-Ha-Ra', 'Mát xơ va, Xa ha ra', 'mát-xơ-va, xa-ha-ra'],
    answer: 'Mát-xơ-va, Xa-ha-ra',
    explanation: 'Chỉ viết hoa chữ cái đầu của mỗi bộ phận và nối các tiếng bằng dấu gạch nối.',
  },
];

export const GRAMMAR_BANKS: GrammarQuestionBankItem[] = [
  // Grade 2
  {
    topicKey: 'tu-loai-2',
    gradeMin: 2,
    gradeMax: 3,
    ruleTitle: 'Từ ngữ chỉ sự vật, hoạt động, đặc điểm',
    ruleSummary: 'Sự vật: người, vật, cây cối, con vật. Hoạt động: việc làm (chạy, đọc, viết). Đặc điểm: màu sắc, hình dáng, tính chất (xanh biếc, chăm chỉ).',
    prompt: 'Trong các từ sau, từ nào là TỪ CHỈ HOẠT ĐỘNG?',
    choices: ['đọc sách', 'quyển vở', 'xanh biếc', 'bàn học'],
    answer: 'đọc sách',
    hint: 'Từ chỉ hoạt động trả lời cho câu hỏi "Làm gì?".',
    explanation: '"đọc sách" chỉ việc làm (hoạt động); "quyển vở, bàn học" chỉ sự vật; "xanh biếc" chỉ đặc điểm.',
  },
  {
    topicKey: 'tu-loai-2',
    gradeMin: 2,
    gradeMax: 3,
    ruleTitle: 'Từ ngữ chỉ sự vật, hoạt động, đặc điểm',
    ruleSummary: 'Từ chỉ đặc điểm giúp miêu tả màu sắc, hình dáng, mùi vị, tính nết của sự vật.',
    prompt: 'Từ nào chỉ ĐẶC ĐIỂM trong câu: "Chú mèo con có bộ lông trắng muốt."?',
    choices: ['trắng muốt', 'chú mèo', 'bộ lông', 'có'],
    answer: 'trắng muốt',
    hint: 'Tìm từ miêu tả màu sắc của bộ lông nhé!',
    explanation: '"trắng muốt" miêu tả màu sắc trắng tinh, là từ chỉ đặc điểm.',
  },
  {
    topicKey: 'kieu-cau-2',
    gradeMin: 2,
    gradeMax: 3,
    ruleTitle: 'Câu giới thiệu, Câu nêu hoạt động, Câu nêu đặc điểm',
    ruleSummary: 'Câu giới thiệu thường có từ "là". Câu nêu hoạt động kể việc làm. Câu nêu đặc điểm miêu tả tính chất.',
    prompt: 'Câu "Em là học sinh lớp Hai." thuộc kiểu câu nào?',
    choices: ['Câu giới thiệu', 'Câu nêu hoạt động', 'Câu nêu đặc điểm', 'Câu hỏi'],
    answer: 'Câu giới thiệu',
    hint: 'Chú ý từ "là" trong câu nhé!',
    explanation: 'Câu dùng để giới thiệu ai là gì/ai với từ "là" thuộc kiểu Câu giới thiệu.',
  },
  {
    topicKey: 'dau-cau-2',
    gradeMin: 2,
    gradeMax: 3,
    ruleTitle: 'Dấu chấm, dấu chấm hỏi, dấu chấm than, dấu phẩy',
    ruleSummary: 'Dấu chấm kết thúc câu kể; dấu chấm hỏi kết thúc câu hỏi; dấu chấm than kết thúc câu bộc lộ cảm xúc/yêu cầu; dấu phẩy ngăn cách các bộ phận cùng chức vụ.',
    prompt: 'Cuối câu "Hôm nay cậu có đi thư viện không..." cần điền dấu câu nào?',
    choices: ['Dấu chấm hỏi (?)', 'Dấu chấm (.)', 'Dấu phẩy (,)', 'Dấu hai chấm (:)'],
    answer: 'Dấu chấm hỏi (?)',
    hint: 'Đây là câu dùng để hỏi bạn điều chưa biết.',
    explanation: 'Câu dùng để hỏi (có từ "có ... không") nên kết thúc bằng dấu chấm hỏi (?).',
  },
  // Grade 3
  {
    topicKey: 'so-sanh-3',
    gradeMin: 3,
    gradeMax: 4,
    ruleTitle: 'Biện pháp so sánh',
    ruleSummary: 'So sánh là đối chiếu sự vật này với sự vật khác có nét tương đồng (thường dùng từ: như, tựa, giống, là...).',
    prompt: 'Trong câu "Trăng tròn như chiếc đĩa bạc lơ lửng giữa trời.", những sự vật nào được so sánh với nhau?',
    choices: ['Trăng và chiếc đĩa bạc', 'Trăng và bầu trời', 'Chiếc đĩa bạc và bầu trời', 'Tròn và lơ lửng'],
    answer: 'Trăng và chiếc đĩa bạc',
    hint: 'Tìm hai sự vật nằm hai bên từ so sánh "như".',
    explanation: 'Tác giả so sánh "Trăng" với "chiếc đĩa bạc" qua từ so sánh "như".',
  },
  {
    topicKey: 'cau-cam-khien-3',
    gradeMin: 3,
    gradeMax: 3,
    ruleTitle: 'Câu kể, câu hỏi, câu cảm, câu khiến',
    ruleSummary: 'Câu cảm bộc lộ cảm xúc (ôi, quá, lắm, thay!). Câu khiến nêu yêu cầu, đề nghị (hãy, đừng, chớ, nhé!).',
    prompt: 'Câu "Các em hãy giữ gìn trường lớp sạch đẹp nhé!" thuộc kiểu câu nào?',
    choices: ['Câu khiến', 'Câu kể', 'Câu hỏi', 'Câu cảm'],
    answer: 'Câu khiến',
    hint: 'Chú ý các từ "hãy", "nhé" nêu lời khuyên, đề nghị.',
    explanation: 'Câu có từ "hãy", "nhé" để đề nghị, khuyên bảo thuộc kiểu Câu khiến.',
  },
  {
    topicKey: 'trai-nghia-3',
    gradeMin: 3,
    gradeMax: 4,
    ruleTitle: 'Từ có nghĩa giống nhau và Từ trái nghĩa',
    ruleSummary: 'Từ trái nghĩa là những từ có nghĩa đối lập nhau (ví dụ: chăm chỉ – lười biếng, đoàn kết – chia rẽ).',
    prompt: 'Cặp từ nào dưới đây là cặp từ TRÁI NGHĨA?',
    choices: ['siêng năng – lười biếng', 'siêng năng – chăm chỉ', 'xinh đẹp – tươi tắn', 'bao la – rộng lớn'],
    answer: 'siêng năng – lười biếng',
    hint: 'Tìm hai từ mang ý nghĩa trái ngược hẳn nhau.',
    explanation: '"siêng năng" và "lười biếng" có nghĩa đối lập nhau; các cặp còn lại là từ đồng nghĩa.',
  },
  // Grade 4
  {
    topicKey: 'danh-dong-tinh-4',
    gradeMin: 4,
    gradeMax: 5,
    ruleTitle: 'Danh từ, Động từ, Tính từ',
    ruleSummary: 'Danh từ chỉ sự vật (người, vật, hiện tượng, khái niệm). Động từ chỉ hoạt động, trạng thái. Tính từ chỉ đặc điểm, tính chất.',
    prompt: 'Trong câu "Cơn gió nhẹ nhàng lướt qua cánh đồng lúa chín.", từ "lướt" thuộc từ loại nào?',
    choices: ['Động từ', 'Danh từ', 'Tính từ', 'Đại từ'],
    answer: 'Động từ',
    hint: 'Từ "lướt" diễn tả hoạt động di chuyển của cơn gió.',
    explanation: '"lướt" là động từ chỉ hoạt động; "cơn gió, cánh đồng, lúa" là danh từ; "nhẹ nhàng, chín" là tính từ.',
  },
  {
    topicKey: 'nhan-hoa-4',
    gradeMin: 4,
    gradeMax: 5,
    ruleTitle: 'Biện pháp nhân hoá',
    ruleSummary: 'Nhân hoá là gọi hoặc tả con vật, cây cối, đồ vật bằng những từ ngữ vốn dùng để gọi hoặc tả con người.',
    prompt: 'Câu văn nào dưới đây sử dụng biện pháp NHÂN HOÁ?',
    choices: [
      'Chị gió khẽ hát ru hàng tre đung đưa trong nắng sớm.',
      'Gió thổi mạnh làm lá rụng đầy sân trường.',
      'Hàng tre xanh rì nằm dọc theo con đường làng.',
      'Nắng sớm chiếu qua khung cửa sổ lớp học.',
    ],
    answer: 'Chị gió khẽ hát ru hàng tre đung đưa trong nắng sớm.',
    hint: 'Tìm câu gọi sự vật như người ("chị") hoặc gán hành động của người ("hát ru").',
    explanation: 'Gọi gió là "chị" và tả gió "khẽ hát ru" là biện pháp nhân hoá rất sinh động.',
  },
  {
    topicKey: 'cn-vn-4',
    gradeMin: 4,
    gradeMax: 5,
    ruleTitle: 'Hai thành phần chính của câu (Chủ ngữ – Vị ngữ)',
    ruleSummary: 'Chủ ngữ trả lời câu hỏi Ai? / Con gì? / Cái gì?. Vị ngữ trả lời câu hỏi Làm gì? / Thế nào? / Là gì?.',
    prompt: 'Xác định CHỦ NGỮ trong câu: "Những bông hoa phượng đỏ thắm báo hiệu mùa hè đã về."',
    choices: ['Những bông hoa phượng đỏ thắm', 'báo hiệu mùa hè đã về', 'mùa hè đã về', 'đỏ thắm báo hiệu'],
    answer: 'Những bông hoa phượng đỏ thắm',
    hint: 'Đặt câu hỏi: "Cái gì báo hiệu mùa hè đã về?"',
    explanation: '"Những bông hoa phượng đỏ thắm" trả lời cho câu hỏi "Cái gì?", là Chủ ngữ của câu.',
  },
  {
    topicKey: 'trang-ngu-4',
    gradeMin: 4,
    gradeMax: 5,
    ruleTitle: 'Thành phần phụ Trạng ngữ',
    ruleSummary: 'Trạng ngữ bổ sung thông tin về thời gian, nơi chốn, nguyên nhân, mục đích, phương tiện cho câu; thường đứng đầu câu và ngăn cách bằng dấu phẩy.',
    prompt: 'Trạng ngữ trong câu "Để bảo vệ môi trường, lớp em tích cực trồng nhiều cây xanh." là trạng ngữ chỉ gì?',
    choices: ['Trạng ngữ chỉ mục đích', 'Trạng ngữ chỉ thời gian', 'Trạng ngữ chỉ nơi chốn', 'Trạng ngữ chỉ phương tiện'],
    answer: 'Trạng ngữ chỉ mục đích',
    hint: 'Trạng ngữ mở đầu bằng từ "Để..." trả lời câu hỏi "Để làm gì?".',
    explanation: 'Cụm "Để bảo vệ môi trường" trả lời câu hỏi "Để làm gì?" -> Trạng ngữ chỉ mục đích.',
  },
  // Grade 5
  {
    topicKey: 'dai-tu-5',
    gradeMin: 5,
    gradeMax: 5,
    ruleTitle: 'Đại từ (xưng hô, thay thế, nghi vấn)',
    ruleSummary: 'Đại từ dùng để xưng hô (tôi, tớ, chúng em, họ...), thay thế (nó, ấy, thế, vậy...) hoặc để hỏi (ai, gì, bao nhiêu...).',
    prompt: 'Từ "chúng em" trong câu "Chúng em rất yêu quý mái trường tiểu học." thuộc từ loại nào?',
    choices: ['Đại từ xưng hô', 'Danh từ riêng', 'Kết từ', 'Tính từ'],
    answer: 'Đại từ xưng hô',
    hint: 'Từ này dùng để người nói tự xưng khi giao tiếp.',
    explanation: '"Chúng em" là đại từ xưng hô ngôi thứ nhất số nhiều.',
  },
  {
    topicKey: 'tu-da-nghia-5',
    gradeMin: 5,
    gradeMax: 5,
    ruleTitle: 'Từ đồng nghĩa và Từ đa nghĩa',
    ruleSummary: 'Từ đa nghĩa có một nghĩa gốc và một hay nhiều nghĩa chuyển (các nghĩa có mối liên hệ với nhau, ví dụ: "mắt" người -> "mắt" na, "chân" người -> "chân" núi).',
    prompt: 'Trong các cụm từ sau, từ "chân" nào được dùng theo NGHĨA CHUYỂN?',
    choices: ['chân núi', 'chân bé', 'đau chân', 'nhón chân'],
    answer: 'chân núi',
    hint: 'Nghĩa gốc là bộ phận cơ thể dùng để đi đứng; nghĩa chuyển chỉ phần dưới cùng của vật.',
    explanation: '"chân núi" chỉ phần dưới cùng tiếp giáp mặt đất của ngọn núi -> dùng theo nghĩa chuyển.',
  },
  {
    topicKey: 'ket-tu-5',
    gradeMin: 5,
    gradeMax: 5,
    ruleTitle: 'Kết từ và Câu ghép',
    ruleSummary: 'Kết từ dùng để nối các từ ngữ hoặc các vế câu (và, nhưng, vì... nên..., tuy... nhưng..., nếu... thì...). Câu ghép có từ 2 cụm C–V không bao chứa nhau trở lên.',
    prompt: 'Cặp kết từ nào thích hợp điền vào chỗ trống: "... trời mưa to ... các bạn vẫn đến lớp đúng giờ."?',
    choices: ['Tuy ... nhưng ...', 'Vì ... nên ...', 'Nếu ... thì ...', 'Không những ... mà ...'],
    answer: 'Tuy ... nhưng ...',
    hint: 'Hai vế câu biểu thị quan hệ tương phản nhau.',
    explanation: 'Hai vế có ý nghĩa tương phản ("trời mưa to" >< "vẫn đến lớp đúng giờ") nên dùng cặp kết từ "Tuy ... nhưng ...".',
  },
  {
    topicKey: 'cau-ghep-5',
    gradeMin: 5,
    gradeMax: 5,
    ruleTitle: 'Câu đơn và Câu ghép',
    ruleSummary: 'Câu đơn có một cụm Chủ ngữ – Vị ngữ làm nòng cốt. Câu ghép có từ hai vế câu (hai cụm C–V) trở lên.',
    prompt: 'Câu nào dưới đây là CÂU GHÉP?',
    choices: [
      'Mặt trời vừa lên, sương mù trên đỉnh núi tan dần.',
      'Mặt trời đỏ rực nhô lên sau rặng tre làng.',
      'Trên sân trường, các bạn học sinh vui vẻ đá cầu.',
      'Những cánh đồng lúa chín vàng ươm dưới nắng thu.',
    ],
    answer: 'Mặt trời vừa lên, sương mù trên đỉnh núi tan dần.',
    hint: 'Đếm số cụm Chủ ngữ – Vị ngữ độc lập trong từng câu!',
    explanation: 'Câu có 2 vế độc lập: Vế 1 (Mặt trời / vừa lên) và Vế 2 (sương mù trên đỉnh núi / tan dần) nối trực tiếp bằng dấu phẩy.',
  },
  {
    topicKey: 'diep-ngu-5',
    gradeMin: 5,
    gradeMax: 5,
    ruleTitle: 'Biện pháp điệp từ, điệp ngữ',
    ruleSummary: 'Điệp từ, điệp ngữ là lặp lại từ hoặc cụm từ để nhấn mạnh ý, tăng sức gợi cảm và tạo nhịp điệu cho câu văn, câu thơ.',
    prompt: 'Việc lặp lại cụm từ "Em yêu" trong "Em yêu tiếng chim hót, em yêu hàng cây xanh, em yêu mái trường thân thương." có tác dụng gì?',
    choices: [
      'Nhấn mạnh tình cảm yêu mến tha thiết và tạo nhịp điệu cho câu văn',
      'Kéo dài câu văn cho đủ số chữ quy định',
      'Thay thế cho dấu chấm câu ở cuối đoạn',
      'Giải thích nghĩa của từ mái trường',
    ],
    answer: 'Nhấn mạnh tình cảm yêu mến tha thiết và tạo nhịp điệu cho câu văn',
    hint: 'Nghĩ xem điệp ngữ làm cảm xúc của người viết trở nên thế nào nhé!',
    explanation: 'Điệp ngữ "Em yêu" nhấn mạnh tình yêu sâu sắc của bạn nhỏ với thiên nhiên và mái trường.',
  },
  {
    topicKey: 'lien-ket-cau-5',
    gradeMin: 5,
    gradeMax: 5,
    ruleTitle: 'Liên kết câu trong đoạn văn',
    ruleSummary: 'Các câu trong đoạn văn liên kết chặt chẽ với nhau bằng 3 cách: lặp từ ngữ, dùng từ ngữ nối (nhưng, vì thế, sau đó...), hoặc dùng từ ngữ thay thế (đại từ, từ đồng nghĩa).',
    prompt: 'Hai câu "Bà em đã ngoài bảy mươi tuổi. Tuy nhiên, đôi mắt bà vẫn còn rất tinh anh." liên kết với nhau bằng cách nào?',
    choices: [
      'Dùng từ ngữ nối ("Tuy nhiên") và lặp từ ngữ ("bà")',
      'Chỉ dùng từ ngữ thay thế',
      'Chỉ dùng dấu ngoặc kép',
      'Không có phép liên kết nào',
    ],
    answer: 'Dùng từ ngữ nối ("Tuy nhiên") và lặp từ ngữ ("bà")',
    hint: 'Quan sát từ đầu câu hai ("Tuy nhiên") và từ lặp lại ("bà").',
    explanation: 'Câu 2 dùng từ ngữ nối "Tuy nhiên" và lặp lại từ "bà" ở câu 1 để liên kết mạch lạc.',
  },
];

export const ESSAY_GUIDES: EssayGuideTemplate[] = [
  {
    key: 'gioi-thieu-ban-than',
    gradeMin: 2,
    gradeMax: 3,
    title: 'Viết đoạn văn giới thiệu bản thân hoặc đồ vật quen thuộc',
    samplePrompt: 'Viết 4 – 5 câu giới thiệu về bản thân em (hoặc một đồ dùng học tập em yêu thích).',
    openingTips: ['Nêu tên em (hoặc tên đồ vật), học lớp mấy / do ai tặng.'],
    bodyTips: ['Nêu đặc điểm nổi bật (hình dáng, màu sắc, sở thích).', 'Kể công dụng hoặc hoạt động thường ngày.'],
    closingTips: ['Nêu tình cảm yêu quý và lời hứa giữ gìn / chăm ngoan.'],
    wordBank: ['ngay ngắn', 'gọn gàng', 'thân thiết', 'chăm chỉ', 'yêu thích', 'đồng hành'],
    sampleParagraph:
      'Em tên là Minh An, học sinh lớp 2A Trường Tiểu học Bình Minh. Em có dáng người nhỏ nhắn và nụ cười rất tươi. Ở lớp, em thích nhất môn Tiếng Việt vì được đọc nhiều câu chuyện hay. Mỗi buổi tối, em luôn tự giác chuẩn bị sách vở thật gọn gàng. Em rất vui khi mỗi ngày đến trường đều học thêm nhiều điều bổ ích.',
  },
  {
    key: 'ke-viec-gia-dinh',
    gradeMin: 2,
    gradeMax: 3,
    title: 'Viết đoạn văn kể về hoạt động hoặc tình cảm với người thân',
    samplePrompt: 'Viết đoạn văn (5 – 7 câu) kể lại một việc làm ý nghĩa em đã làm cùng người thân trong gia đình.',
    openingTips: ['Giới thiệu thời gian, hoàn cảnh và người thân cùng tham gia.'],
    bodyTips: ['Kể trình tự các bước thực hiện (đầu tiên, tiếp theo, sau đó...).', 'Tả không khí vui vẻ, lời nói ấm áp của mọi người.'],
    closingTips: ['Nêu cảm xúc hạnh phúc và lòng biết ơn với gia đình.'],
    wordBank: ['ấm áp', 'sum vầy', 'khéo léo', 'rộn rã', 'yêu thương', 'hạnh phúc', 'tận tình'],
    sampleParagraph:
      'Chủ nhật tuần trước, em cùng mẹ dọn dẹp và tưới hoa ngoài ban công. Đầu tiên, em cẩn thận nhặt những chiếc lá vàng rơi dưới chậu cây. Tiếp theo, em cầm bình tưới nhẹ nhàng từng gốc hoa hồng và hoa mười giờ. Mẹ khen em khéo tay và mỉm cười thật hiền. Nhìn ban công xanh mát, sạch đẹp, em thấy lòng vui phơi phới và càng thêm yêu mái ấm gia đình mình.',
  },
  {
    key: 'ta-con-vat-cay-coi',
    gradeMin: 4,
    gradeMax: 4,
    title: 'Viết bài văn miêu tả con vật hoặc cây cối',
    samplePrompt: 'Lập dàn ý và viết bài văn miêu tả một loài cây (hoặc một con vật nuôi) gắn bó với em.',
    openingTips: ['Mở bài trực tiếp hoặc gián tiếp: Giới thiệu đối tượng miêu tả (trồng/nuôi ở đâu, từ bao giờ).'],
    bodyTips: [
      'Tả bao quát: hình dáng chung, kích thước, màu sắc nổi bật.',
      'Tả chi tiết từng bộ phận (rễ, thân, cành, lá, hoa, quả — hoặc mắt, tai, bộ lông, dáng đi).',
      'Tả hoạt động / sự thay đổi theo mùa và lợi ích, kỷ niệm gắn bó.',
    ],
    closingTips: ['Kết bài mở rộng hoặc không mở rộng: Nêu tình cảm yêu quý, ý thức chăm sóc, bảo vệ.'],
    wordBank: ['sum suê', 'xanh mướt', 'tán lá rợp bóng', 'óng mượt', 'nhanh thoăn thoắt', 'gắn bó', 'kỉ niệm'],
    sampleParagraph:
      'Giữa sân trường em có một cây phượng vĩ đã nhiều năm tuổi. Thân cây to tròn, vỏ xù xì màu nâu sẫm như bàn tay người ông hiền hậu. Tán lá phượng xoè rộng như chiếc ô xanh khổng lồ che mát cho chúng em mỗi giờ ra chơi. Hè về, từng chùm hoa phượng nở đỏ rực một góc trời, rộn rã cùng tiếng ve kêu. Cây phượng mãi là người bạn thân thiết lưu giữ biết bao kỉ niệm đẹp của tuổi học trò.',
  },
  {
    key: 'ke-chuyen-sang-tao',
    gradeMin: 4,
    gradeMax: 5,
    title: 'Viết bài văn kể lại câu chuyện / kể chuyện sáng tạo',
    samplePrompt: 'Kể lại một câu chuyện đã đọc, đã nghe bằng lời của em (có thể thay đổi ngôi kể hoặc thêm chi tiết miêu tả, lời thoại sinh động).',
    openingTips: ['Giới thiệu tên câu chuyện, hoàn cảnh mở đầu và nhân vật chính.'],
    bodyTips: [
      'Kể lại các sự việc theo trình tự hợp lí (mở đầu – diễn biến – cao trào – kết thúc).',
      'Kết hợp miêu tả ngoại hình, cử chỉ, suy nghĩ và lời đối thoại của nhân vật.',
      'Sáng tạo thêm chi tiết giàu hình ảnh hoặc cảm xúc tự nhiên.',
    ],
    closingTips: ['Nêu kết thúc câu chuyện và bài học ý nghĩa rút ra cho bản thân.'],
    wordBank: ['bỗng nhiên', 'can đảm', 'nhân hậu', 'bâng khuâng', 'rạng rỡ', 'bài học sâu sắc', 'trân trọng'],
    sampleParagraph:
      'Ngày xửa ngày xưa, ở một ngôi làng ven núi có cậu bé nổi tiếng thông minh và giàu lòng nhân hậu. Một hôm, khi thấy chú chim nhỏ bị thương nằm bên vệ đường, cậu nhẹ nhàng nâng chú lên bàn tay ấm áp và mang về chăm sóc. Mỗi ngày, cậu kiên nhẫn cho chim ăn hạt thóc vàng và trò chuyện cùng bạn nhỏ. Khi đôi cánh khoẻ lại, chú chim cất tiếng hót trong veo cảm ơn rồi bay vút lên bầu trời xanh. Câu chuyện nhắc nhở em luôn biết yêu thương và giúp đỡ mọi sinh vật quanh mình.',
  },
  {
    key: 'ta-phong-canh-ta-nguoi',
    gradeMin: 5,
    gradeMax: 5,
    title: 'Viết bài văn tả phong cảnh hoặc tả người (Lớp 5)',
    samplePrompt: 'Viết bài văn tả một cảnh đẹp thiên nhiên quê hương (hoặc tả một người thân / thầy cô mà em kính yêu).',
    openingTips: ['Mở bài gián tiếp giàu cảm xúc: dẫn dắt từ một kỉ niệm, câu thơ hay bức tranh để giới thiệu cảnh/người.'],
    bodyTips: [
      'Tả bao quát ấn tượng đầu tiên về không gian / dáng vẻ.',
      'Tả chi tiết theo trình tự không gian hoặc thời gian (sáng – trưa – chiều) / ngoại hình kết hợp tính tình, cử chỉ.',
      'Sử dụng biện pháp so sánh, nhân hoá, điệp ngữ và câu ghép để lời văn mềm mại, giàu sức gợi.',
    ],
    closingTips: ['Kết bài mở rộng: khẳng định tình yêu quê hương / lòng biết ơn sâu sắc và lời hứa phấn đấu.'],
    wordBank: ['bát ngát', 'lấp lánh', 'dịu dàng', 'hiền hậu', 'bao la', 'toả nắng', 'khắc sâu', 'tự hào'],
    sampleParagraph:
      'Mỗi khi bình minh hé rạng, cánh đồng lúa quê em lại khoác lên mình tấm áo vàng óng ả đẹp như một bức tranh. Từ đằng đông, ông mặt trời từ từ nhô lên, rải những tia nắng dịu nhẹ xuống từng giọt sương còn đọng trên lá lúa. Gió sớm khẽ lướt qua làm sóng lúa dập dờn như mặt biển vàng mênh mông, thoang thoảng hương thơm ngọt ngào của đất trời. Xa xa, những cánh cò trắng chao nghiêng trên nền trời xanh thẳm. Càng ngắm nhìn quê hương đổi mới từng ngày, em càng thêm tự hào và quyết tâm học thật giỏi để góp phần xây dựng đất nước.',
  },
  {
    key: 'neu-y-kien',
    gradeMin: 4,
    gradeMax: 5,
    title: 'Viết đoạn văn nêu ý kiến (tán thành hoặc phản đối)',
    samplePrompt: 'Viết đoạn văn nêu ý kiến của em về một việc làm có ích (như đọc sách mỗi ngày, bảo vệ môi trường xanh, tiết kiệm điện...).',
    openingTips: ['Câu mở đoạn nêu rõ ý kiến tán thành (hoặc phản đối) của em về sự việc, hiện tượng.'],
    bodyTips: [
      'Đưa ra ít nhất 2 – 3 lí lẽ thuyết phục, sắp xếp mạch lạc (Thứ nhất là..., Hơn nữa..., Không chỉ vậy...).',
      'Nêu dẫn chứng cụ thể, gần gũi từ cuộc sống học đường hoặc gia đình.',
    ],
    closingTips: ['Câu kết đoạn khẳng định lại quan điểm và gửi gắm lời kêu gọi hành động tích cực.'],
    wordBank: ['hoàn toàn tán thành', 'thiết thực', 'lợi ích to lớn', 'thứ nhất', 'hơn nữa', 'chung tay', 'ý thức'],
    sampleParagraph:
      'Em hoàn toàn tán thành việc xây dựng góc đọc sách xanh ngay trong mỗi lớp học. Thứ nhất, đọc sách giúp chúng em mở rộng vốn từ tiếng Việt, hiểu thêm nhiều kiến thức khoa học và lịch sử thú vị. Hơn nữa, thay vì dán mắt vào màn hình điện thoại trong giờ nghỉ, các bạn có thể cùng nhau trao đổi về những câu chuyện giàu tính nhân văn. Ở lớp em, từ khi có tủ sách mini, giờ ra chơi trở nên bổ ích và gắn kết hơn hẳn. Vì vậy, mỗi học sinh hãy cùng chung tay giữ gìn và lan toả thói quen đọc sách mỗi ngày.',
  },
];
