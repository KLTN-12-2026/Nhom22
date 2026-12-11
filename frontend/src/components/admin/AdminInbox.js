'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ErrorState, Icon, Pagination } from '@/components/ui';
import { apiFetch } from '@/lib/api-client';
import { ADMIN_INBOX, ADMIN_SECTIONS, inboxTarget, inboxUrl, isAdminQuiet, quietKey } from '@/lib/admin-realtime.mjs';

const quietEvent = 'vl:admin-quiet';
const dateTime = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' });

function subscribeQuiet(listener) {
  window.addEventListener('storage', listener);
  window.addEventListener(quietEvent, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(quietEvent, listener);
  };
}

function QuietSetting({ userId }) {
  const quiet = useSyncExternalStore(subscribeQuiet, () => isAdminQuiet(userId), () => false);
  const [error, setError] = useState(false);
  function change(event) {
    try {
      localStorage.setItem(quietKey(userId), String(event.target.checked));
      window.dispatchEvent(new Event(quietEvent));
    } catch {
      setError(true);
    }
  }
  return (
    <div>
      <label className="adm-inbox-quiet">
        <input type="checkbox" checked={quiet} onChange={change} />
        <span>Không làm phiền</span>
      </label>
      {error && <p className="small" role="alert">Trình duyệt chưa lưu được cài đặt.</p>}
    </div>
  );
}

function useInbox(userId, options) {
  const url = inboxUrl(options);
  return useQuery({
    queryKey: ['admin-inbox', userId, url],
    queryFn: ({ signal }) => apiFetch(url, { signal }),
    enabled: userId != null,
    staleTime: 15_000,
  });
}

function InboxItems({ userId, query, onOpen }) {
  const router = useRouter();
  const client = useQueryClient();
  const open = useMutation({
    mutationFn: async item => {
      if (!item.daDocAt) {
        await apiFetch(`${ADMIN_INBOX}/${encodeURIComponent(item.id)}`, {
          method: 'PATCH', body: JSON.stringify({ daDoc: true }),
        });
      }
      return item;
    },
    onSuccess: item => {
      void client.invalidateQueries({ queryKey: ['admin-inbox', userId] });
      onOpen?.();
      router.push(inboxTarget(item));
    },
  });
  if (query.isPending) return <p className="small" role="status">Đang tải thông báo…</p>;
  if (query.error && !query.data) return <ErrorState description={query.error.message} traceId={query.error.traceId} onRetry={query.refetch} />;
  const items = query.data?.thongBao.items ?? [];
  return (
    <>
      {open.error && <p className="notice notice-warning" role="alert">{open.error.message}</p>}
      {items.length === 0 ? <p className="small muted">Chưa có thông báo trong bộ lọc này.</p> : (
        <ul className="adm-inbox-list" aria-busy={open.isPending}>
          {items.map(item => (
            <li key={item.id}>
              <button type="button" disabled={open.isPending} onClick={() => open.mutate(item)}>
                <span>
                  <strong>{item.tieuDe}</strong>
                  <small>
                    {ADMIN_SECTIONS[item.muc]?.[0]} · #{item.muc === 'HO_TRO' ? 'HT-' : ''}{item.doiTuongId}
                    {' · '}<time dateTime={item.createdAt}>{dateTime.format(new Date(item.createdAt))}</time>
                  </small>
                </span>
                {!item.daDocAt && <span className="stamp stamp-accent">Chưa đọc</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function AdminNotificationBell({ userId }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const wrapper = useRef(null);
  const panel = useId();
  const query = useInbox(userId, { size: 5 });
  const count = query.data?.soChuaDoc ?? 0;
  useEffect(() => {
    if (!open) return undefined;
    function outside(event) { if (!wrapper.current?.contains(event.target)) setOpen(false); }
    function escape(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <div className="adm-inbox-wrap" ref={wrapper}>
      <button ref={trigger} className="adm-icon-btn" type="button"
        aria-label={count ? `Thông báo quản trị, ${count} chưa đọc` : 'Thông báo quản trị'}
        title="Thông báo quản trị" aria-expanded={open} aria-controls={open ? panel : undefined}
        onClick={() => { if (!open) void query.refetch(); setOpen(!open); }}>
        <Icon name="bell" />
        {count > 0 && <span aria-hidden="true" className="adm-badge adm-inbox-count">{count > 99 ? '99+' : count}</span>}
      </button>
      {open && <section className="adm-inbox-panel" id={panel} aria-label="Thông báo quản trị">
        <h2>Thông báo quản trị</h2>
        <QuietSetting userId={userId} />
        <InboxItems userId={userId} query={query} onOpen={() => setOpen(false)} />
        <Link className="btn btn-secondary" href="/quan-tri/hop-thu" onClick={() => setOpen(false)}>Mở hộp thư</Link>
      </section>}
    </div>
  );
}

export function AdminInbox({ userId }) {
  const [filters, setFilters] = useState({ section: '', unread: false, page: 0 });
  const query = useInbox(userId, filters);
  const totalPages = query.data?.thongBao.totalPages ?? 0;
  const safePage = Math.min(filters.page, Math.max(0, totalPages - 1));
  const visible = useInbox(userId, { ...filters, page: query.data ? safePage : filters.page });
  return (
    <section className="adm-card adm-card-body" aria-label="Hộp thư quản trị">
      <div className="adm-inbox-filters">
        <label className="field"><span>Mục quản trị</span>
          <select className="input" value={filters.section}
            onChange={event => setFilters({ ...filters, page: 0, section: event.target.value })}>
            <option value="">Tất cả mục</option>
            {Object.entries(ADMIN_SECTIONS).map(([value, [label]]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="adm-inbox-quiet">
          <input type="checkbox" checked={filters.unread}
            onChange={event => setFilters({ ...filters, page: 0, unread: event.target.checked })} />
          <span>Chỉ xem chưa đọc</span>
        </label>
        <QuietSetting userId={userId} />
      </div>
      <InboxItems userId={userId} query={visible} />
      <Pagination page={safePage + 1} totalPages={totalPages} onPageChange={page => setFilters({ ...filters, page: page - 1 })} />
    </section>
  );
}
