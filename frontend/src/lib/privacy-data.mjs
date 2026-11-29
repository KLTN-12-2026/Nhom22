export const DELETION_POLICY = [
  ['Tiến độ học, lịch sử ôn, bài luyện, sổ tay, điểm, huy hiệu, thông báo', 'Xóa'],
  ['Mục tiêu kỳ thi, hội thoại AI, điểm từng âm', 'Xóa'],
  ['Yêu cầu AI, thẻ nháp, kết quả phát âm và bản ghi âm', 'Xóa'],
  ['Bộ thẻ riêng tư và tệp riêng', 'Xóa; bản sao người khác đã tạo vẫn giữ'],
  ['Bộ thẻ đang công khai', 'Giữ, tác giả hiện "Người dùng đã xóa"'],
  ['Gói dịch vụ', 'Kết thúc ngay, không hoàn tiền'],
  ['Giao dịch thanh toán', 'Giữ để đối soát, không còn gắn email của bạn'],
  ['Email, tên, mật khẩu, ảnh đại diện', 'Xóa; email có thể đăng ký lại'],
];

export const EXPORT_GROUPS = [
  { title: 'Tài khoản', items: 'hồ sơ, thiết lập học, quyền riêng tư, thông báo, đăng nhập liên kết' },
  { title: 'Học tập', items: 'bộ thẻ, thẻ, tiến độ, lịch sử ôn, phiên học, bài luyện, lỗi, sổ tay' },
  { title: 'Cá nhân hóa', items: 'mục tiêu kỳ thi, hội thoại AI và từng lượt, kết quả phát âm, điểm từng âm' },
  { title: 'Động lực', items: 'điểm thưởng, huy hiệu, thử thách, khôi phục chuỗi' },
  { title: 'Gói và hỗ trợ', items: 'gói dịch vụ, giao dịch, xác minh HSSV, phiếu hỗ trợ, lượt dùng dịch vụ' },
];

export function exportFilename(date) {
  const d = date instanceof Date ? date : new Date(date);
  const pad = n => String(n).padStart(2, '0');
  return `vocablearning-du-lieu-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
}
