'use client';
import { useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { DELETION_RECEIPT_KEY, parseDeletionReceipt } from '@/lib/account-deletion';
import styles from './page.module.css';

const subscribe = () => () => {};
const serverSnapshot = () => null;
const snapshot = () => {
  try { return window.sessionStorage.getItem(DELETION_RECEIPT_KEY); } catch { return null; }
};

export default function AccountDeletionResultPage() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const receipt = useMemo(() => parseDeletionReceipt(raw), [raw]);
  return <div className={styles.page}>
    <header className={styles.header}><Link href="/" className="brand"><img className="brand-mark" src="/shared/assets/mascot-mark.svg" alt="" width="28" height="28" /><span>Vocab<span className="brand-accent">Learning</span></span></Link><ThemeToggle /></header>
    <main id="main" className={styles.main}>
      <section className={`sheet ${styles.result}`} aria-labelledby="page-title">
        <Icon name={receipt ? 'check' : 'mail'} />
        <div className="form-head"><div className="form-code"><span>Tài khoản</span><span>Yêu cầu xóa dữ liệu</span></div><h1 id="page-title">{receipt ? 'Đã nhận yêu cầu xóa tài khoản' : 'Thông tin yêu cầu xóa tài khoản'}</h1></div>
        {receipt ? <>
          <p>Bạn đã được đăng xuất khỏi mọi thiết bị. Hệ thống sẽ gửi email xác nhận khi xử lý xóa dữ liệu hoàn tất.</p>
          <dl className={styles.details}><dt>Mã yêu cầu</dt><dd>{receipt.id}</dd><dt>Phạm vi</dt><dd>Toàn bộ tài khoản</dd><dt>Trạng thái khi gửi</dt><dd><span className="stamp stamp-warning">{receipt.trangThai === 'HOAN_TAT' ? 'Hoàn tất' : receipt.trangThai === 'DANG_XU_LY' ? 'Đang xử lý' : 'Chờ xử lý'}</span></dd><dt>Gửi lúc</dt><dd>{new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(receipt.yeuCauAt))} (giờ Việt Nam)</dd></dl>
          <p className="notice notice-warning">Tài khoản đã ngừng truy cập. Yêu cầu không thể hủy và dữ liệu đã xóa không thể khôi phục.</p>
          <p className={styles.hint}>Đây là thông tin tại thời điểm gửi yêu cầu. Vui lòng kiểm tra email để biết khi việc xóa hoàn tất.</p>
        </> : <p>Không có thông tin yêu cầu trên trình duyệt này. Nếu bạn đã gửi yêu cầu xóa tài khoản, hãy kiểm tra email xác nhận từ hệ thống.</p>}
        <div className={styles.actions}><Link href="/dang-nhap" className="btn btn-primary">Về trang đăng nhập</Link><Link href="/" className="btn btn-quiet">Về trang chủ</Link></div>
      </section>
    </main>
  </div>;
}
