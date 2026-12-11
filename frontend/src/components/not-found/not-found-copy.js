/**
 * Copy cho trang 404.
 * Tách riêng khỏi component để dễ sửa lời thoại mà không đụng logic tương tác.
 */

/** Mỗi lần chạm vào Mực, nó dạy một từ tiếng Anh liên quan tới chuyện "đi lạc". */
export const LOST_WORDS = [
  { word: 'lost', ipa: '/lɒst/', pos: 'adj', vi: 'bị lạc', line: 'Mình lạc thật rồi. Đề này không có trang bạn tìm.' },
  { word: 'missing', ipa: '/ˈmɪsɪŋ/', pos: 'adj', vi: 'bị thiếu, mất tích', line: 'Trang này đang mất tích, Mực tìm cả buổi chưa thấy.' },
  { word: 'search', ipa: '/sɜːtʃ/', pos: 'verb', vi: 'tìm kiếm', line: 'Mực soi kính lúp khắp nơi rồi đó.' },
  { word: 'wander', ipa: '/ˈwɒndə(r)/', pos: 'verb', vi: 'đi lang thang', line: 'Lang thang một chút cũng được, miễn là học được từ mới.' },
  { word: 'detour', ipa: '/ˈdiːtʊə(r)/', pos: 'noun', vi: 'đường vòng', line: 'Coi như mình đi đường vòng. Chọn một đáp án bên cạnh nhé.' },
  { word: 'nowhere', ipa: '/ˈnəʊweə(r)/', pos: 'adv', vi: 'không nơi nào', line: 'Đường dẫn này dẫn tới... không nơi nào cả.' },
  { word: 'typo', ipa: '/ˈtaɪpəʊ/', pos: 'noun', vi: 'lỗi gõ phím', line: 'Có khi chỉ là một lỗi gõ phím thôi. Kiểm tra lại địa chỉ xem?' },
];

/** Lời chào khi trang vừa mở (chưa ai chạm vào Mực). */
export const GREETING = 'Ơ kìa, câu này không có trong đề! Chạm vào Mực để học một từ mới nhé.';

/** Lời than khi bị chạm liên tục. */
export const DIZZY_LINE = 'Ối, chóng mặt quá! Cho Mực nghỉ một chút đã.';

/**
 * Các "đáp án" để rời trang 404.
 * `href` = null nghĩa là hành động quay lại (router.back) thay vì điều hướng cố định.
 */
export const ANSWERS = [
  { key: 'A', label: 'Về trang chủ', hint: 'Bắt đầu lại từ trang đầu tiên', href: '/', say: 'Về nhà thôi! Trang chủ lúc nào cũng ở đó.' },
  { key: 'B', label: 'Học bài hôm nay', hint: 'Ôn vài thẻ đến hạn cho tỉnh táo', href: '/hom-nay', say: 'Ôn vài thẻ là hết lạc ngay, Mực hứa!' },
  { key: 'C', label: 'Dạo thư viện bộ thẻ', hint: 'Xem các bộ mẫu và bộ được chia sẻ', href: '/thu-vien', say: 'Thư viện nhiều bộ thẻ hay lắm, đi cùng Mực nhé.' },
  { key: 'D', label: 'Quay lại trang trước', hint: 'Như bấm nút lùi của trình duyệt', href: null, say: 'Lùi một bước, coi như chưa có gì xảy ra.' },
];
