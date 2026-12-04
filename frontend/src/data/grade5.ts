import type { Chapter, LessonItem, SkillTag } from '../types/vietnamese';

type G5Spec = [
  num: number,
  week: number,
  title: string,
  page: number,
  grammar: string,
  writing: string,
  speaking: string,
];

function buildG5(semester: 1 | 2, chapterId: string, specs: G5Spec[]): LessonItem[] {
  return specs.map(([num, week, title, page, grammarFocus, writingFocus, speakingFocus]) => {
    const skills: SkillTag[] = ['tap-doc'];
    if (grammarFocus) skills.push('luyen-tu-cau');
    if (writingFocus) skills.push('tap-lam-van');
    if (speakingFocus) skills.push('noi-nghe');
    return {
      id: `tv5-t${semester}-b${String(num).padStart(2, '0')}`,
      grade: 5,
      semester,
      chapterId,
      week,
      lessonNumber: `Bài ${num}`,
      title,
      page,
      readingTitle: title,
      grammarFocus: grammarFocus || undefined,
      writingFocus: writingFocus || undefined,
      speakingFocus: speakingFocus || undefined,
      spellingFocus: grammarFocus.includes('Viết hoa') || grammarFocus.includes('tên')
        ? grammarFocus
        : 'Luyện chính tả & diễn đạt mạch lạc chuẩn Tiếng Việt lớp 5',
      skills,
    };
  });
}

export const GRADE5_CHAPTERS: Chapter[] = [
  // ==================== TẬP 1 ====================
  {
    id: 'tv5-t1-c1',
    grade: 5,
    semester: 1,
    index: 1,
    title: 'Chủ điểm 1: Thế giới tuổi thơ',
    subtitle: 'Tuần 1 – Tuần 4 · Ôn Danh – Động – Tính từ, Đại từ · Kể chuyện sáng tạo & Báo cáo công việc',
    accent: '#D95D39',
    lessons: buildG5(1, 'tv5-t1-c1', [
      [1, 1, 'Thanh âm của gió', 8, 'Luyện từ và câu: Luyện tập về danh từ, động từ, tính từ', 'Tìm hiểu cách viết bài văn kể chuyện sáng tạo', ''],
      [2, 1, 'Cánh đồng hoa', 13, '', 'Tìm hiểu cách viết bài văn kể chuyện sáng tạo (tiếp)', 'Đọc mở rộng'],
      [3, 2, 'Tuổi Ngựa', 18, 'Luyện từ và câu: Đại từ', 'Lập dàn ý cho bài văn kể chuyện sáng tạo', ''],
      [4, 2, 'Bến sông tuổi thơ', 23, '', 'Viết bài văn kể chuyện sáng tạo', 'Nói và nghe: Những câu chuyện thú vị'],
      [5, 3, 'Tiếng hạt nảy mầm', 28, 'Luyện từ và câu: Luyện tập về đại từ', 'Đánh giá, chỉnh sửa bài văn kể chuyện sáng tạo', ''],
      [6, 3, 'Ngôi sao sân cỏ', 31, '', 'Tìm hiểu cách viết báo cáo công việc', 'Đọc mở rộng'],
      [7, 4, 'Bộ sưu tập độc đáo', 36, 'Luyện từ và câu: Luyện tập về đại từ (tiếp)', 'Viết báo cáo công việc', ''],
      [8, 4, 'Hành tinh kì lạ', 41, '', 'Đánh giá, chỉnh sửa báo cáo công việc', 'Nói và nghe: Những điểm vui chơi lí thú'],
    ]),
  },
  {
    id: 'tv5-t1-c2',
    grade: 5,
    semester: 1,
    index: 2,
    title: 'Chủ điểm 2: Thiên nhiên kì thú',
    subtitle: 'Tuần 5 – Tuần 9 · Từ đồng nghĩa, Từ đa nghĩa · Bài văn tả phong cảnh (Sơn Đoòng, Hạ Long, Xa-ha-ra)',
    accent: '#2B8A6E',
    lessons: buildG5(1, 'tv5-t1-c2', [
      [9, 5, 'Trước cổng trời', 46, 'Luyện từ và câu: Từ đồng nghĩa', 'Tìm hiểu cách viết bài văn tả phong cảnh', ''],
      [10, 5, 'Kì diệu rừng xanh', 51, '', 'Tìm hiểu cách viết bài văn tả phong cảnh (tiếp)', 'Đọc mở rộng'],
      [11, 6, 'Hang Sơn Đoòng – những điều kì thú', 56, 'Luyện từ và câu: Luyện tập về từ đồng nghĩa', 'Viết mở bài và kết bài cho bài văn tả phong cảnh', ''],
      [12, 6, 'Những hòn đảo trên vịnh Hạ Long', 60, '', 'Quan sát phong cảnh', 'Nói và nghe: Bảo tồn động vật hoang dã'],
      [13, 7, 'Mầm non', 64, 'Luyện từ và câu: Từ đa nghĩa', 'Lập dàn ý cho bài văn tả phong cảnh', ''],
      [14, 7, 'Những ngọn núi nóng rẫy', 68, '', 'Viết đoạn văn tả phong cảnh', 'Đọc mở rộng'],
      [15, 8, 'Bài ca về mặt trời', 72, 'Luyện từ và câu: Luyện tập về từ đa nghĩa', 'Viết bài văn tả phong cảnh', ''],
      [16, 8, 'Xin chào, Xa-ha-ra', 76, 'Ôn tập & Đánh giá giữa HK1', 'Đánh giá, chỉnh sửa bài văn tả phong cảnh', 'Nói và nghe: Cảnh đẹp thiên nhiên'],
    ]),
  },
  {
    id: 'tv5-t1-c3',
    grade: 5,
    semester: 1,
    index: 3,
    title: 'Chủ điểm 3: Trên con đường học tập',
    subtitle: 'Tuần 10 – Tuần 13 · Sử dụng từ điển, Dấu gạch ngang · Giới thiệu nhân vật sách & Cảm xúc về câu chuyện',
    accent: '#2D7DD2',
    lessons: buildG5(1, 'tv5-t1-c3', [
      [17, 10, 'Thư gửi các học sinh', 89, 'Luyện từ và câu: Sử dụng từ điển', 'Tìm hiểu cách viết đoạn văn giới thiệu nhân vật trong sách', ''],
      [18, 10, 'Tấm gương tự học', 94, '', 'Tìm ý cho đoạn văn giới thiệu nhân vật trong sách', 'Đọc mở rộng'],
      [19, 11, 'Trải nghiệm để sáng tạo', 98, 'Luyện từ và câu: Luyện tập sử dụng từ điển', 'Viết đoạn văn giới thiệu nhân vật trong sách', ''],
      [20, 11, 'Khổ luyện thành tài', 102, '', 'Đánh giá, chỉnh sửa đoạn văn giới thiệu nhân vật', 'Nói và nghe: Cuốn sách tôi yêu'],
      [21, 12, 'Thế giới trong trang sách', 105, 'Luyện từ và câu: Dấu gạch ngang', 'Tìm hiểu cách viết đoạn văn nêu cảm xúc về câu chuyện', ''],
      [22, 12, 'Từ những câu chuyện ấu thơ', 110, '', 'Tìm ý cho đoạn văn nêu cảm xúc về câu chuyện', 'Đọc mở rộng'],
      [23, 13, 'Giới thiệu sách Dế Mèn phiêu lưu kí', 114, 'Luyện từ và câu: Luyện tập về dấu gạch ngang', 'Viết đoạn văn nêu cảm xúc về một câu chuyện', ''],
      [24, 13, 'Tinh thần học tập của nhà Phi-lít', 117, '', 'Đánh giá, chỉnh sửa đoạn văn nêu cảm xúc', 'Nói và nghe: Lợi ích của tự học'],
    ]),
  },
  {
    id: 'tv5-t1-c4',
    grade: 5,
    semester: 1,
    index: 4,
    title: 'Chủ điểm 4: Nghệ thuật muôn màu',
    subtitle: 'Tuần 14 – Tuần 18 · Điệp từ, điệp ngữ & Kết từ · Cảm xúc về bài thơ & Giới thiệu nhân vật phim hoạt hình',
    accent: '#8E5A99',
    lessons: buildG5(1, 'tv5-t1-c4', [
      [25, 14, 'Tiếng đàn ba-la-lai-ca trên sông Đà', 122, 'Luyện từ và câu: Biện pháp điệp từ, điệp ngữ', 'Tìm hiểu cách viết đoạn văn nêu cảm xúc về bài thơ', ''],
      [26, 14, 'Trí tưởng tượng phong phú', 127, '', 'Tìm ý cho đoạn văn nêu cảm xúc về bài thơ', 'Đọc mở rộng'],
      [27, 15, 'Tranh làng Hồ', 132, 'Luyện từ và câu: Luyện tập về điệp từ, điệp ngữ', 'Viết đoạn văn nêu cảm xúc về một bài thơ', ''],
      [28, 15, 'Hát quan họ', 136, '', 'Đánh giá, chỉnh sửa đoạn văn nêu cảm xúc bài thơ', 'Nói và nghe: Chương trình nghệ thuật em yêu thích'],
      [29, 16, 'Phim hoạt hình Chú ốc sên bay', 140, 'Luyện từ và câu: Kết từ', 'Tìm hiểu cách viết đoạn văn giới thiệu nhân vật hoạt hình', ''],
      [30, 16, 'Nghệ thuật múa ba lê', 145, '', 'Tìm ý giới thiệu nhân vật phim hoạt hình', 'Đọc mở rộng'],
      [31, 17, 'Một ngôi chùa độc đáo', 149, 'Luyện từ và câu: Luyện tập về kết từ', 'Viết đoạn văn giới thiệu nhân vật phim hoạt hình', ''],
      [32, 17, 'Sự tích chú Tễu', 153, 'Ôn tập & Đánh giá cuối HK1', 'Đánh giá, chỉnh sửa bài viết', 'Nói và nghe: Bộ phim yêu thích'],
    ]),
  },

  // ==================== TẬP 2 ====================
  {
    id: 'tv5-t2-c1',
    grade: 5,
    semester: 2,
    index: 1,
    title: 'Chủ điểm 5: Vẻ đẹp cuộc sống',
    subtitle: 'Tuần 19 – Tuần 22 · Câu đơn và Câu ghép, Cách nối các vế câu ghép · Bài văn tả người',
    accent: '#C85A53',
    lessons: buildG5(2, 'tv5-t2-c1', [
      [1, 19, 'Tiếng hát của người đá', 8, 'Luyện từ và câu: Câu đơn và câu ghép', 'Tìm hiểu cách viết bài văn tả người', ''],
      [2, 19, 'Khúc hát ru những em bé lớn trên lưng mẹ', 13, '', 'Viết mở bài và kết bài cho bài văn tả người', 'Đọc mở rộng'],
      [3, 20, 'Hạt gạo làng ta', 17, 'Luyện từ và câu: Cách nối các vế câu ghép', 'Quan sát để viết bài văn tả người', ''],
      [4, 20, 'Hộp quà màu thiên thanh', 22, '', 'Lập dàn ý cho bài văn tả người', 'Nói và nghe: Nét đẹp học đường'],
      [5, 21, 'Giỏ hoa tháng Năm', 26, 'Luyện từ và câu: Cách nối các vế câu ghép (tiếp)', 'Viết đoạn văn tả người', ''],
      [6, 21, 'Thư của bố', 30, '', 'Viết bài văn tả người (Bài viết số 1)', 'Đọc mở rộng'],
      [7, 22, 'Đoàn thuyền đánh cá', 34, 'Luyện từ và câu: Luyện tập về câu ghép', 'Đánh giá, chỉnh sửa bài văn tả người', ''],
      [8, 22, 'Khu rừng của Mát', 38, '', 'Viết bài văn tả người (Bài viết số 2)', 'Nói và nghe: Những ý kiến khác biệt'],
    ]),
  },
  {
    id: 'tv5-t2-c2',
    grade: 5,
    semester: 2,
    index: 2,
    title: 'Chủ điểm 6: Hương sắc trăm miền',
    subtitle: 'Tuần 23 – Tuần 27 · Liên kết câu (lặp từ, từ nối, thay thế) · Cảm xúc về sự việc & Viết chương trình hoạt động',
    accent: '#E07A2F',
    lessons: buildG5(2, 'tv5-t2-c2', [
      [9, 23, 'Hội thổi cơm thi ở Đồng Vân', 43, 'Luyện từ và câu: Liên kết câu bằng cách lặp từ ngữ', 'Tìm hiểu cách viết đoạn văn nêu cảm xúc về sự việc', ''],
      [10, 23, 'Những búp chè trên cây cổ thụ', 48, '', 'Tìm ý cho đoạn văn nêu cảm xúc về sự việc', 'Đọc mở rộng'],
      [11, 24, 'Hương cốm mùa thu', 53, 'Luyện từ và câu: Liên kết câu bằng từ ngữ nối', 'Viết đoạn văn nêu cảm xúc về một sự việc', ''],
      [12, 24, 'Vũ điệu trên nương thổ cẩm', 57, '', 'Đánh giá, chỉnh sửa đoạn văn cảm xúc', 'Nói và nghe: Địa điểm tham quan, du lịch'],
      [13, 25, 'Đàn t’rưng – tiếng ca đại ngàn', 61, 'Luyện từ và câu: Liên kết câu bằng từ ngữ thay thế', 'Tìm hiểu cách viết chương trình hoạt động', ''],
      [14, 25, 'Đường quê Đồng Tháp Mười', 66, '', 'Viết chương trình hoạt động (Bài viết số 1)', 'Đọc mở rộng'],
      [15, 26, 'Xuồng ba lá quê tôi', 70, 'Luyện từ và câu: Luyện tập liên kết câu trong đoạn văn', 'Đánh giá, chỉnh sửa chương trình hoạt động', ''],
      [16, 26, 'Về thăm Đất Mũi', 73, 'Ôn tập & Đánh giá giữa HK2', 'Viết chương trình hoạt động (Bài viết số 2)', 'Nói và nghe: Sản vật địa phương'],
    ]),
  },
  {
    id: 'tv5-t2-c3',
    grade: 5,
    semester: 2,
    index: 3,
    title: 'Chủ điểm 7: Tiếp bước cha ông',
    subtitle: 'Tuần 28 – Tuần 31 · Viết hoa thể hiện sự tôn trọng đặc biệt · Viết đoạn văn nêu ý kiến tán thành',
    accent: '#B5651D',
    lessons: buildG5(2, 'tv5-t2-c3', [
      [17, 28, 'Nghìn năm văn hiến', 88, 'Luyện từ và câu: Luyện tập về đại từ và kết từ', 'Tìm hiểu cách viết đoạn văn nêu ý kiến tán thành', ''],
      [18, 28, 'Người thầy của muôn đời', 93, '', 'Tìm ý cho đoạn văn nêu ý kiến tán thành', 'Đọc mở rộng'],
      [19, 29, 'Danh y Tuệ Tĩnh', 97, 'Luyện từ và câu: Luyện tập từ đồng nghĩa và từ đa nghĩa', 'Viết đoạn văn nêu ý kiến tán thành (Bài 1)', ''],
      [20, 29, 'Cụ Đồ Chiểu', 101, '', 'Đánh giá, chỉnh sửa đoạn văn nêu ý kiến tán thành', 'Nói và nghe: Đền ơn đáp nghĩa'],
      [21, 30, 'Anh hùng Lao động Trần Đại Nghĩa', 106, 'Luyện từ và câu: Luyện tập về câu ghép', 'Viết đoạn văn nêu ý kiến tán thành (Bài 2)', ''],
      [22, 30, 'Bộ đội về làng', 109, '', 'Luyện viết đoạn văn nêu cảm xúc về sự việc', 'Đọc mở rộng'],
      [23, 31, 'Về ngôi nhà đang xây', 113, 'Luyện từ và câu: Viết hoa danh từ chung thể hiện sự tôn trọng', 'Luyện tập lập dàn ý bài văn tả phong cảnh', ''],
      [24, 31, 'Việt Nam quê hương ta', 117, '', 'Luyện viết bài văn tả phong cảnh', 'Nói và nghe: Di tích lịch sử'],
    ]),
  },
  {
    id: 'tv5-t2-c4',
    grade: 5,
    semester: 2,
    index: 4,
    title: 'Chủ điểm 8: Thế giới của chúng ta',
    subtitle: 'Tuần 32 – Tuần 35 · Viết tên người & địa lí nước ngoài, Liên kết câu · Ý kiến phản đối & Tổng ôn Tiểu học',
    accent: '#2B7A78',
    lessons: buildG5(2, 'tv5-t2-c4', [
      [25, 32, 'Bài ca Trái Đất', 122, 'Luyện từ và câu: Cách viết tên người và tên địa lí nước ngoài', 'Luyện tập lập dàn ý cho bài văn tả người', ''],
      [26, 32, 'Những con hạc giấy', 126, '', 'Luyện viết bài văn tả người', 'Đọc mở rộng'],
      [27, 33, 'Một người hùng thầm lặng', 130, 'Luyện từ và câu: Luyện tập về dấu gạch ngang', 'Tìm hiểu cách viết đoạn văn nêu ý kiến phản đối', ''],
      [28, 33, 'Giờ Trái Đất', 135, '', 'Tìm ý cho đoạn văn nêu ý kiến phản đối', 'Nói và nghe: Trải nghiệm ngày hè'],
      [29, 34, 'Điện thoại di động', 140, 'Luyện từ và câu: Luyện tập liên kết câu trong đoạn văn', 'Viết đoạn văn nêu ý kiến phản đối', ''],
      [30, 34, 'Thành phố thông minh Mát-xơ-va', 144, 'Ôn tập & Đánh giá cuối năm học (Chuyển cấp THCS)', 'Đánh giá, chỉnh sửa bài viết cuối năm', 'Đọc mở rộng'],
    ]),
  },
];
