'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const SUFFIX = 'VocabLearning';

const TITLES = [
  ['/ai-giai-thich', 'AI giải thích'],
  ['/ai-lich-su', 'Lịch sử AI'],
  ['/ai-viet-cau', 'AI sửa câu'],
  ['/ai-xuong-the', 'AI tạo thẻ'],
  ['/ban-do-lam-chu', 'Bản đồ làm chủ'],
  ['/bang-xep-hang', 'Bảng xếp hạng'],
  ['/bat-dau', 'Bắt đầu'],
  ['/bo-the/tao', 'Tạo bộ thẻ'],
  ['/bo-the', 'Bộ thẻ'],
  ['/ca-nhan/bao-mat', 'Bảo mật tài khoản'],
  ['/ca-nhan/du-lieu', 'Dữ liệu cá nhân'],
  ['/ca-nhan/giao-dien', 'Giao diện'],
  ['/ca-nhan/hoc-tap', 'Cài đặt học tập'],
  ['/ca-nhan/rieng-tu', 'Quyền riêng tư'],
  ['/ca-nhan/thong-bao', 'Cài đặt thông báo'],
  ['/ca-nhan', 'Hồ sơ cá nhân'],
  ['/goi-y', 'Gợi ý từ vựng'],
  ['/hoc-phien', 'Phiên học'],
  ['/hoc-tong-ket', 'Tổng kết phiên học'],
  ['/hoc-thu', 'Học thử'],
  ['/hoc', 'Học từ vựng'],
  ['/hoi-thoai-ai', 'Hội thoại AI'],
  ['/hom-nay', 'Hôm nay'],
  ['/luyen-tap-ket-qua', 'Kết quả luyện tập'],
  ['/luyen-tap-lam-bai', 'Làm bài luyện tập'],
  ['/luyen-tap-lich-su', 'Lịch sử luyện tập'],
  ['/luyen-tap', 'Luyện tập'],
  ['/muc-tieu-thi', 'Mục tiêu thi'],
  ['/on-tap-ca-nhan', 'Ôn tập cá nhân'],
  ['/phat-am-am-vi', 'Âm vị phát âm'],
  ['/phat-am-lich-su', 'Lịch sử phát âm'],
  ['/phat-am', 'Luyện phát âm'],
  ['/phieu-ho-tro', 'Phiếu hỗ trợ'],
  ['/quan-tri/bao-cao', 'Quản trị · Báo cáo'],
  ['/quan-tri/bo-mau', 'Quản trị · Bộ mẫu'],
  ['/quan-tri/chu-de', 'Quản trị · Chủ đề'],
  ['/quan-tri/dich-vu', 'Quản trị · Dịch vụ'],
  ['/quan-tri/doanh-thu', 'Quản trị · Doanh thu'],
  ['/quan-tri/dong-luc', 'Quản trị · Động lực'],
  ['/quan-tri/duyet-cong-khai', 'Quản trị · Duyệt công khai'],
  ['/quan-tri/hop-thu', 'Quản trị · Hộp thư'],
  ['/quan-tri/nhat-ky', 'Quản trị · Nhật ký'],
  ['/quan-tri/tac-vu', 'Quản trị · Tác vụ nền'],
  ['/quan-tri/tai-khoan', 'Quản trị · Tài khoản'],
  ['/quan-tri/thanh-toan', 'Quản trị · Thanh toán'],
  ['/quan-tri/thong-bao', 'Quản trị · Thông báo'],
  ['/quan-tri/tiep-nhan-ho-tro', 'Quản trị · Tiếp nhận hỗ trợ'],
  ['/quan-tri/uu-dai', 'Quản trị · Ưu đãi'],
  ['/quan-tri', 'Quản trị'],
  ['/so-tay', 'Sổ tay'],
  ['/thanh-tich', 'Thành tích'],
  ['/thanh-toan-goi', 'Gói dịch vụ'],
  ['/thanh-toan-ket-qua', 'Kết quả thanh toán'],
  ['/thanh-toan-lich-su', 'Lịch sử thanh toán'],
  ['/thong-ke', 'Thống kê'],
  ['/tiep-nhan-ho-tro', 'Tiếp nhận hỗ trợ'],
  ['/truyen-hom-nay', 'Truyện hôm nay'],
  ['/tong-ket-tuan', 'Tổng kết tuần'],
  ['/yeu-cau-cong-khai', 'Yêu cầu công khai'],
  ['/chon-khu-vuc', 'Chọn khu vực'],
  ['/dang-ky', 'Đăng ký'],
  ['/dang-nhap', 'Đăng nhập'],
  ['/dat-lai-mat-khau', 'Đặt lại mật khẩu'],
  ['/quen-mat-khau', 'Quên mật khẩu'],
  ['/xac-thuc-email', 'Xác thực email'],
  ['/chinh-sach', 'Chính sách'],
  ['/huong-dan', 'Hướng dẫn'],
  ['/tac-gia', 'Tác giả'],
  ['/thu-vien', 'Thư viện'],
  ['/tim-kiem', 'Tìm kiếm'],
  ['/tu-dien', 'Từ điển']
];

const OWN_TITLE = /^\/(thu-vien\/[^/]+|gioi-thieu)\/?$/;

export function titleFor(pathname) {
  if (!pathname || pathname === '/' || OWN_TITLE.test(pathname)) return null;
  const hit = TITLES.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  return hit ? `${hit[1]} — ${SUFFIX}` : null;
}

export function RouteTitle() {
  const pathname = usePathname();
  useEffect(() => {
    const title = titleFor(pathname);
    if (!title) return undefined;
    const apply = () => { if (document.title !== title) document.title = title; };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
