'use client';
import { useScrollableTabs } from '@/hooks/useScrollableTabs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Icon } from '@/components/ui';
import { MemberSheet, ProfileStrip } from '@/components/profile/MemberSheet';
import styles from './layout.module.css';

const TABS = [
  { href: '/ca-nhan', label: 'Tổng quan', icon: 'user' },
  { href: '/ca-nhan/hoc-tap', label: 'Thiết lập học', icon: 'target' },
  { href: '/ca-nhan/giao-dien', label: 'Giao diện', icon: 'sparkles' },
  { href: '/ca-nhan/bao-mat', label: 'Bảo mật', icon: 'shield' },
  { href: '/ca-nhan/rieng-tu', label: 'Quyền riêng tư', icon: 'eye' },
  { href: '/ca-nhan/thong-bao', label: 'Thông báo', icon: 'bell' },
  { href: '/ca-nhan/du-lieu', label: 'Dữ liệu', icon: 'download' },
];

export default function ProfileLayout({ children }) {
  const pathname = usePathname();
  const { data: me, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => apiFetch('/api/v1/me') });

  const tabs = useScrollableTabs(isLoading ? null : pathname);

  if (isLoading) {
    return <div className="page"><div className="sheet"><div className="skeleton"><div className="sk sk-title"></div><div className="sk sk-row"></div><div className="sk sk-row"></div></div></div></div>;
  }

  const overview = pathname === '/ca-nhan';

  return (
    <div className={`page ${styles.profile}`}>
      {overview ? <MemberSheet me={me} /> : <ProfileStrip me={me} />}
      <nav ref={tabs} className={`${styles.tabs} scroll-tabs`} aria-label="Tài khoản">
        {TABS.map(tab => (
          <Link key={tab.href} href={tab.href} className={styles.tab} aria-current={pathname === tab.href ? 'page' : undefined}>
            <Icon name={tab.icon} />{tab.label}
          </Link>
        ))}
      </nav>
      {overview ? children : <section className="sheet" aria-labelledby="page-title">{children}</section>}
    </div>
  );
}
