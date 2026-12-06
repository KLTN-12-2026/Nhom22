'use client';
import { AvatarImage } from '@/components/ui/AvatarImage';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui';
import { mucOpen, readMucName } from '@/lib/mascot.mjs';

export function MobileNavigation({ groups, onLogout, user, avatar }) {
  const dialog = useRef(null);
  const pathname = usePathname();
  useEffect(() => {
    const closeOnDesktop = () => { if (window.innerWidth >= 1024) dialog.current?.close(); };
    window.addEventListener('resize', closeOnDesktop);
    return () => window.removeEventListener('resize', closeOnDesktop);
  }, []);
  useEffect(() => { dialog.current?.close(); }, [pathname]);
  return <>
    <button type="button" className="btn btn-quiet btn-icon app-menu-button" aria-label="Mở điều hướng" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}><Icon name="menu" /></button>
    <dialog className="app-menu" ref={dialog} aria-labelledby="app-menu-title" onClick={event => { if (event.target === dialog.current) { const rect = dialog.current.getBoundingClientRect(); if (event.clientX > rect.right) dialog.current.close(); } }}>
      <div className="app-menu-head"><h2 id="app-menu-title" className="app-menu-brand"><img src="/shared/assets/mascot-mark.svg" alt="" width="28" height="28" /><span>Vocab<span className="brand-accent">Learning</span></span></h2><button type="button" className="app-menu-close" aria-label="Đóng điều hướng" onClick={() => dialog.current.close()}><Icon name="x" /></button></div>
      <nav aria-label="Điều hướng di động">{groups.map((group, index) => <div className="nav-group" key={group.group}><p className="nav-group-title"><span className="rail-no" aria-hidden="true">{index + 1}</span>{group.group}</p>{group.items.map(item => <Link key={item.key} className="nav-link" href={item.href} style={item.hue ? { '--hue': item.hue } : undefined} aria-current={(item.href==='/ca-nhan' ? pathname===item.href : pathname===item.href || pathname.startsWith(item.href+'/')) ? 'page' : undefined} onClick={() => dialog.current.close()}><Icon name={item.icon} /><span>{item.label}</span></Link>)}</div>)}</nav>
      <div className="app-menu-foot"><button type="button" className="app-menu-muc" onClick={() => { dialog.current.close(); setTimeout(mucOpen, 0); }}><img src="/shared/assets/mascot-mark.svg" alt="" width="24" height="24" /><span suppressHydrationWarning>Hỏi {readMucName()}</span></button>{user && <Link href="/ca-nhan" className="app-menu-who" onClick={() => dialog.current.close()}><span className="rail-avatar"><AvatarImage src={avatar?.downloadUrl} name={user.tenHienThi || "U"} size={36} /></span><span><strong>{user.tenHienThi || 'User'}</strong><small>{user.email}</small></span></Link>}<button type="button" className="app-menu-out" onClick={() => { dialog.current.close(); onLogout(); }}><Icon name="logout" />Đăng xuất</button></div>
    </dialog>
  </>;
}
