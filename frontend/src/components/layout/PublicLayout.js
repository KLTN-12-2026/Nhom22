'use client';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';

import { AppShell } from './AppShell';
import { GlobalSearch } from './GlobalSearch';

export function PublicLayout({ children }) {
  const pathname = usePathname();

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/api/v1/me'),
    retry: false,
    staleTime: 60000
  });

  const navLinks = [
    { href: '/thu-vien', label: 'Thư viện', key: 'library' },
    { href: '/tu-dien', label: 'Từ điển', key: 'dictionary' },
    { href: '/huong-dan', label: 'Cách học', key: 'guide' },
    { href: '/chinh-sach', label: 'Chính sách', key: 'policy' },
    { href: '/gioi-thieu', label: 'Tác giả', key: 'about' },
  ];



  if (me) {
    return (
      <AppShell user={me} isAdmin={me.vaiTro?.includes('ADMIN')}>
        {children}
      </AppShell>
    );
  }

  return (
    <div className="public-layout">
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/" className="brand">
            <img className="brand-mark" src="/shared/assets/mascot-mark.svg" alt="" width="28" height="28" />
            <span>Vocab<span className="brand-accent">Learning</span></span>
          </Link>

          <nav className="site-nav" aria-label="Trang công khai">
            {navLinks.map(link => (
              <Link
                key={link.key}
                href={link.href}
                aria-current={pathname.startsWith(link.href) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <GlobalSearch className="site-search" placeholder="Tra từ, tìm bộ thẻ…" pages={[{ href: '/thu-vien', label: 'Thư viện', icon: 'library' }, { href: '/tu-dien', label: 'Từ điển Anh – Việt', icon: 'book' },{ href: '/huong-dan', label: 'Cách học', icon: 'info' }, { href: '/chinh-sach', label: 'Chính sách', icon: 'file' }, { href: '/gioi-thieu', label: 'Tác giả & góp ý', icon: 'heart' }, { href: '/dang-nhap', label: 'Đăng nhập', icon: 'user' }, { href: '/dang-ky', label: 'Tạo tài khoản', icon: 'user' }]} />

          <div className="header-actions"><ThemeToggle />
            <Link href="/dang-nhap" className="btn btn-quiet">Đăng nhập</Link>
            <Link href="/dang-ky" className="btn btn-primary site-create">Tạo tài khoản</Link>
          </div>
        </div>
      </header>

      <main className="app-main" id="main" style={{ paddingBottom: 'var(--space-7)', minHeight: 'calc(100vh - var(--header-h))' }}>
        {children}
      </main>
    </div>
  );
}
