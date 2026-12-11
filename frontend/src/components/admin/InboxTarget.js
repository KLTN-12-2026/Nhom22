'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ErrorState } from '@/components/ui';
import { apiFetch } from '@/lib/api-client';

export function useInboxTarget() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const id = params.get('muc');
  return {
    id,
    dismiss() {
      if (!id) return;
      const next = new URLSearchParams(params);
      next.delete('muc');
      router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
    },
  };
}

export function useInboxDetail(id, key, endpoint) {
  return useQuery({
    queryKey: [...key, 'inbox-target', id],
    queryFn: ({ signal }) => apiFetch(`${endpoint}/${encodeURIComponent(id)}`, { signal }),
    enabled: !!id,
    retry: false,
  });
}

export function InboxTargetNotice({ id, pending, unavailable, error, onRetry }) {
  if (!id) return null;
  if (pending) return <p className="small" role="status">Đang mở mục từ hộp thư…</p>;
  if (unavailable || error?.status === 404) {
    return <p className="notice notice-warning" role="status">Mục trong thông báo đã được xử lý hoặc không còn khả dụng.</p>;
  }
  if (error) return <ErrorState description={error.message} traceId={error.traceId} onRetry={onRetry} />;
  return null;
}
