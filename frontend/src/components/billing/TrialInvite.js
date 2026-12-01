'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Icon } from '@/components/ui';
import { planKey } from '@/lib/tier.mjs';

export const subscriptionKey = ['billing', 'subscription'];

export function useTrial(enabled = true) {
  const client = useQueryClient();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({ queryKey: subscriptionKey, queryFn: () => apiFetch('/api/v1/me/subscription'), enabled });
  const start = async () => {
    setBusy(true);
    setMessage('');
    try {
      await apiFetch('/api/v1/me/subscription/trial', { method: 'POST' });
      client.invalidateQueries({ queryKey: planKey });
      client.invalidateQueries({ queryKey: ['billing'] });
      client.invalidateQueries({ queryKey: ['service-quota'] });
      setMessage('Đã bật dùng thử Premium 7 ngày.');
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };
  const neverSubscribed = data?.trangThai === 'CHUA_CO_GOI';
  return {
    eligible: neverSubscribed && !!data?.duocDungThu,
    missing: neverSubscribed && !data?.duocDungThu && data?.soNgayHocConThieu > 0 ? data.soNgayHocConThieu : null,
    start, busy, message
  };
}

export function TrialButton({ trial, className = 'btn btn-primary btn-sm' }) {
  return <button type="button" className={className} onClick={trial.start} disabled={trial.busy}>
    <Icon name="star" />{trial.busy ? 'Đang bật…' : 'Dùng thử Premium 7 ngày'}
  </button>;
}

export function missingText(days) {
  return `Học thêm ${days} ngày (mỗi ngày ít nhất 5 lượt ôn) để mở dùng thử Premium 7 ngày miễn phí.`;
}

export function TrialPanel() {
  const trial = useTrial();
  if (!trial.eligible && !trial.missing && !trial.message) return null;
  return <section className="panel" aria-labelledby="trial-title">
    <h2 className="panel-title" id="trial-title">Dùng thử Premium</h2>
    <p className="small muted" style={{ marginBottom: 'var(--sp-4)' }}>
      {trial.message || (trial.eligible
        ? 'Bạn đã học đều đặn. Mở 7 ngày Premium miễn phí: dạng bài nghe–viết, AI giải thích mọi câu sai, hội thoại AI.'
        : missingText(trial.missing))}
    </p>
    {trial.eligible && !trial.message && <TrialButton trial={trial} />}
  </section>;
}
