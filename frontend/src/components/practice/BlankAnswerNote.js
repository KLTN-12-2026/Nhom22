'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Button } from '@/components/ui';
import styles from './BlankAnswerNote.module.css';

export function BlankAnswerNote({ theId }) {
  const client = useQueryClient();
  const add = useMutation({
    mutationFn: () => apiFetch(`/api/v1/notebook/${theId}`, { method: 'PUT', body: JSON.stringify({ danhDauThuCong: true }) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['notebook'] })
  });
  return (
    <div className={styles.note}>
      <p className="small muted">Bạn bỏ trống câu này nên từ chưa được đưa vào sổ tay.</p>
      {theId && (add.isSuccess
        ? <p className="small" role="status">Đã thêm vào sổ tay.</p>
        : <Button type="button" variant="secondary" disabled={add.isPending} onClick={() => add.mutate()}>{add.isPending ? 'Đang thêm…' : 'Thêm vào sổ tay'}</Button>)}
      {add.error && <p className="notice notice-danger" role="alert">{add.error.message}</p>}
    </div>
  );
}
