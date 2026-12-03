'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Button } from '@/components/ui';
import { LEVELS, describeNewCards, describeSuggestion, levelName, settingsWithLevel } from '@/lib/level.mjs';
import styles from './LevelPanel.module.css';

export function LevelPanel({ plan }) {
  const client = useQueryClient();
  const settings = useQuery({ queryKey: ['learning-settings'], queryFn: () => apiFetch('/api/v1/me/learning-settings') });
  const refresh = () => Promise.all([
    client.invalidateQueries({ queryKey: ['learning-today'] }),
    client.invalidateQueries({ queryKey: ['learning-settings'] })
  ]);
  const change = useMutation({
    mutationFn: async trinhDo => {
      const current = await apiFetch('/api/v1/me/learning-settings');
      return apiFetch('/api/v1/me/learning-settings', { method: 'PUT', body: JSON.stringify(settingsWithLevel(current, trinhDo)) });
    },
    onSuccess: refresh
  });
  const decide = useMutation({
    mutationFn: dongY => apiFetch('/api/v1/learning/level-suggestion', {
      method: 'POST', body: JSON.stringify({ trinhDoDeXuat: plan.goiYTrinhDo.trinhDoDeXuat, dongY })
    }),
    onSettled: refresh
  });
  const level = settings.data?.trinhDo || '';
  const suggestion = plan.goiYTrinhDo;
  const failed = change.error || decide.error;

  return (
    <section className={styles.panel} aria-label="Trình độ của bạn">
      <p className={styles.why}>{describeNewCards(plan.tuMoiTheoTrinhDo)
        || (level ? `Từ mới được chọn theo trình độ ${levelName(level)}.` : 'Chọn trình độ để từ mới hợp sức bạn hơn.')}</p>
      <label className={styles.pick}>
        <span>Trình độ</span>
        <select className="select" value={level} disabled={!settings.data || change.isPending} onChange={event => change.mutate(event.target.value)}>
          {!level && <option value="" disabled>Chưa chọn</option>}
          {LEVELS.map(item => <option key={item.v} value={item.v}>{item.t}</option>)}
        </select>
      </label>
      {suggestion && (
        <div className={`notice ${styles.suggest}`} role="status">
          <p>{describeSuggestion(suggestion)}</p>
          <div className={styles.actions}>
            <Button type="button" variant="primary" disabled={decide.isPending} onClick={() => decide.mutate(true)}>Đổi trình độ</Button>
            <Button type="button" variant="secondary" disabled={decide.isPending} onClick={() => decide.mutate(false)}>Giữ nguyên</Button>
          </div>
        </div>
      )}
      {failed && <p className="notice notice-danger" role="alert">{failed.message}</p>}
    </section>
  );
}
