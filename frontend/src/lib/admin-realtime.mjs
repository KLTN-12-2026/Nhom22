export const ADMIN_STREAM = '/api/v1/admin/events/stream';
export const ADMIN_INBOX = '/api/v1/admin/notifications';

export const ADMIN_SECTIONS = {
  CONG_KHAI: ['Duyệt công khai', 'duyet-cong-khai', [['publish-requests', 'admin']]],
  HO_TRO: ['Tiếp nhận hỗ trợ', 'tiep-nhan-ho-tro', [['admin-support-tickets']]],
  BAO_CAO: ['Báo cáo vi phạm', 'bao-cao', [['admin-reports']]],
  HSSV: ['Xác minh HSSV', 'xac-minh-hssv', [['admin-student-pending'], ['admin-student-verifications']]],
  THANH_TOAN: ['Thanh toán và gói', 'thanh-toan', [['billing', 'admin'], ['billing', 'revenue'], ['billing-plans']]],
  TAC_VU: ['Tác vụ nền', 'tac-vu', [['admin-jobs'], ['admin-jobs-summary'], ['admin-service-usage']]],
  DICH_VU: ['Dịch vụ và hạn mức', 'dich-vu', [['admin-service-quota'], ['admin-service-quotas'], ['admin-service-usage']]],
  TAI_KHOAN: ['Tài khoản và vai trò', 'tai-khoan', [['admin-users'], ['admin-user-detail'], ['admin-user-audit']]],
  NHAT_KY: ['Nhật ký thao tác', 'nhat-ky', [['admin-audit']]],
  BO_MAU: ['Bộ mẫu và thẻ', 'bo-mau', [['admin-decks'], ['admin-deck'], ['admin-cards']]],
  CHU_DE: ['Chủ đề và nhãn', 'chu-de', [['admin', 'topics'], ['admin', 'tags'], ['admin-topics']]],
  DONG_LUC: ['Huy hiệu và thử thách', 'dong-luc', [['admin', 'engagement']]],
  UU_DAI: ['Ưu đãi', 'uu-dai', [['admin-offers']]],
  KHUYEN_MAI: ['Mã khuyến mãi', 'khuyen-mai', [['admin-promotions']]],
  THONG_BAO: ['Thông báo hệ thống', 'thong-bao', [['admin', 'announcements']]],
};

export const ADMIN_QUEUE_KEYS = [['admin-queue'], ['admin-dashboard']];
export const ADMIN_QUERY_KEYS = [
  ...ADMIN_QUEUE_KEYS, ['admin-inbox'], ...Object.values(ADMIN_SECTIONS).flatMap(([, , keys]) => keys),
];

export function inboxTarget(item) {
  const section = ADMIN_SECTIONS[item.muc];
  if (!section) return '/quan-tri';
  const key = item.muc === 'TAI_KHOAN' ? 'nguoi' : 'muc';
  const params = new URLSearchParams({ [key]: item.doiTuongId });
  return `/quan-tri/${section[1]}?${params}`;
}

export function inboxUrl({ page = 0, size = 20, section = '', unread = false } = {}) {
  const params = new URLSearchParams({ page, size });
  if (section) params.set('muc', section);
  if (unread) params.set('chuaDoc', 'true');
  return `${ADMIN_INBOX}?${params}`;
}

export const quietKey = userId => `vocab:admin-quiet:${userId}`;

export function isAdminQuiet(userId) {
  try { return localStorage.getItem(quietKey(userId)) === 'true'; }
  catch { return false; }
}
