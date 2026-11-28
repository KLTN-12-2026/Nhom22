import { apiFetch, resetCsrf } from '@/lib/api-client';

export const DELETION_RESULT_PATH = '/yeu-cau-xoa-tai-khoan';
export const DELETION_RECEIPT_KEY = 'vocab:account-deletion:receipt:v1';

export const DELETION_POLICY = [
  ['Dữ liệu học và nội dung riêng tư', 'Xóa tiến độ, lịch sử ôn, bài luyện, sổ tay, điểm, huy hiệu, thông báo, yêu cầu AI, thẻ nháp, kết quả phát âm, bản ghi âm, phiếu hỗ trợ và phản hồi. Bộ thẻ riêng tư và tệp riêng bị xóa. Bản sao người khác đã tạo vẫn được giữ.'],
  ['Bộ thẻ đang công khai', 'Giữ lại để người khác tiếp tục học. Tác giả hiển thị là “Người dùng đã xóa”.'],
  ['Gói dịch vụ và thanh toán', 'Gói kết thúc ngay và không hoàn tiền. Giao dịch thanh toán được giữ để đối soát trên tài khoản đã ẩn danh.'],
  ['Thông tin cá nhân', 'Xóa thông tin email, tên, mật khẩu và ảnh đại diện khỏi tài khoản; giữ bản ghi tài khoản đã ẩn danh. Bạn có thể dùng lại email để đăng ký sau khi xử lý hoàn tất.'],
];

export async function requestAccountDeletion({ xacNhan, matKhau }) {
  return apiFetch('/api/v1/me/deletion-requests', {
    method: 'POST',
    body: JSON.stringify({ xacNhan: xacNhan.trim(), matKhau: matKhau || null }),
  });
}

// Only the server's receipt is kept for the signed-out result page, never credentials.
export async function finishAccountDeletion(receipt, client, storage, navigate) {
  try {
    storage?.setItem(DELETION_RECEIPT_KEY, JSON.stringify({
      id: receipt.id, phamVi: receipt.phamVi, trangThai: receipt.trangThai, yeuCauAt: receipt.yeuCauAt,
    }));
  } catch { /* Signing out must still finish when browser storage is unavailable. */ }
  await client.cancelQueries();
  resetCsrf();
  // A full document navigation discards the in-memory QueryClient. Clearing it here
  // would wake the mounted auth guard and race this navigation with a login redirect.
  navigate(DELETION_RESULT_PATH);
}

export function parseDeletionReceipt(raw) {
  try {
    const receipt = JSON.parse(raw);
    return receipt && typeof receipt.id === 'string' && receipt.phamVi === 'TAI_KHOAN'
      && ['CHO_XU_LY', 'DANG_XU_LY', 'HOAN_TAT'].includes(receipt.trangThai)
      && Number.isFinite(Date.parse(receipt.yeuCauAt)) ? receipt : null;
  } catch { return null; }
}
