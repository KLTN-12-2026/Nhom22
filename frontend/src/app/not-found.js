import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import styles from '@/components/not-found/NotFound.module.css';

/*
 * Root not-found: Next.js dùng file này cho mọi URL không khớp route (catch-all 404)
 * và cho mọi lời gọi notFound() không có not-found.js gần hơn.
 *
 * Lưu ý hiệu năng (docs Next 16): root not-found được gửi kèm mọi route, nên phần
 * tương tác được tách bằng next/dynamic để chunk JS của nó chỉ tải khi trang 404
 * thật sự hiển thị. Phần khung (header, brand) giữ là Server Component.
 */
const NotFoundScene = dynamic(
  () => import('@/components/not-found/NotFoundScene').then(m => m.NotFoundScene),
  {
    // Khung tạm trong lúc chờ chunk, giữ chiều cao để layout không giật
    loading: () => (
      <main id="main" className={`${styles.card} ${styles.cardLoading}`} aria-busy="true">
        <h1 className={styles.title}>Không tìm thấy trang</h1>
      </main>
    ),
  },
);

export const metadata = {
  title: 'Không tìm thấy trang',
};

export default function NotFound() {
  return (
    <div className={styles.root} data-page="not-found">
      <header className={styles.header}>
        <Link className="brand" href="/">
          <img className="brand-mark" src="/shared/assets/mascot-mark.svg" alt="" width="28" height="28" />
          <span>Vocab<span className="brand-accent">Learning</span></span>
        </Link>
        <ThemeToggle className="theme-auth" />
      </header>

      {/* Mẩu giấy trôi lơ lửng phía sau, thuần trang trí */}
      <div className={styles.scraps} aria-hidden="true">
        <span>lost</span>
        <span>?</span>
        <span>/ˈmɪsɪŋ/</span>
        <span>A B C D</span>
        <span>404</span>
      </div>

      <NotFoundScene />
    </div>
  );
}
