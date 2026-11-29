export const JOB_STATES = ['CHO', 'DANG_CHAY', 'LOI', 'KHONG_XAC_DINH', 'XONG'];

const STATE_LABEL = { CHO: 'Chờ', DANG_CHAY: 'Đang chạy', LOI: 'Lỗi', KHONG_XAC_DINH: 'Chưa xác định', XONG: 'Hoàn tất' };
const STATE_TONE = { CHO: 'mute', DANG_CHAY: 'acc', LOI: 'bad', KHONG_XAC_DINH: 'warn', XONG: 'ok' };
const TYPE_LABEL = {
  AI_TAO_THE: 'Tạo thẻ bằng AI',
  AI_TAC_VU: 'Yêu cầu AI',
  AI_ANH_THE: 'Tạo ảnh thẻ',
  XOA_TAI_KHOAN: 'Xóa tài khoản',
};
const REF_LABEL = { yeuCauId: 'Yêu cầu AI', yeuCauAiId: 'Yêu cầu AI', nguoiDungId: 'Người dùng', yeuCauXoaId: 'Yêu cầu xóa', theId: 'Thẻ', boTheId: 'Bộ thẻ', hoiThoaiId: 'Hội thoại AI' };

export const jobStateLabel = state => STATE_LABEL[state] || state;
export const jobStateTone = state => STATE_TONE[state] || 'mute';
export const jobTypeLabel = type => TYPE_LABEL[type] || String(type || '').toLowerCase().replaceAll('_', ' ');
export const refLabel = key => REF_LABEL[key] || key;

export function jobUrl({ trangThai, loai, page = 0, size = 20 }) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (trangThai) params.set('trangThai', trangThai);
  if (loai) params.set('loai', loai);
  return `/api/v1/admin/jobs?${params}`;
}
