'use client';
import { ErrorState } from '@/components/ui';
export function RemoteState({ queries, children }) {
  const error = queries.find(q => q.isError);
  if (error) return <ErrorState description={error.error.message} onRetry={() => queries.forEach(q => q.refetch())} />;
  if (queries.some(q => q.isPending)) return <p role="status">Đang tải dữ liệu…</p>;
  return children;
}
export function EmptyData({ children = 'Chưa có dữ liệu.' }) { return <p className="notice" role="status">{children}</p>; }
