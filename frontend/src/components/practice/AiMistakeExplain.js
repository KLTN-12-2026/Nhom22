'use client';
import { useEffect } from 'react';
import { Icon } from '@/components/ui';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { useAiRequest } from '@/hooks/useAiRequest';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import styles from './AiMistakeExplain.module.css';

export function AiMistakeExplain({ sessionId, questionId, existing }) {
  const ai = useAiRequest();
  const quota = usePlanAccess().of('AI_GIAI_THICH');
  const { resume } = ai;
  const existingId = existing?.requestId;
  useEffect(() => {
    if (existingId) resume(existingId);
  }, [existingId, resume]);

  const ketQua = ai.data?.trangThai === 'HOAN_TAT' ? ai.data.ketQua : null;
  if (ketQua) {
    return <div className={styles.box} aria-live="polite">
      <span className={styles.kicker}>Vì sao chưa đúng{ai.data.moPhong ? ' · nội dung mô phỏng' : ''}</span>
      <p>{ketQua.giaiThich}</p>
      {ketQua.meoNho && <p className={styles.tip}><strong>Mẹo nhớ:</strong> {ketQua.meoNho}</p>}
      {ketQua.viDu && <p className={styles.example} lang="en">{ketQua.viDu}</p>}
    </div>;
  }

  const start = () => ai.start(`/api/v1/practice/sessions/${encodeURIComponent(sessionId)}/questions/${encodeURIComponent(questionId)}/ai-explanation`);
  const remaining = quota && quota.remaining != null ? `còn ${quota.remaining}/${quota.limit} lượt hôm nay` : null;
  return <div className={styles.bar}>
    <GuardedAction feature="AI_GIAI_THICH" className="btn btn-quiet btn-sm" onClick={start} disabled={ai.busy}>
      <Icon name="book" />{ai.busy ? 'Đang giải thích…' : 'Vì sao sai?'}
    </GuardedAction>
    {remaining && !ai.busy && <span className={styles.left}>{remaining}</span>}
    {ai.error && <span role="alert" className={styles.err}>{ai.error}</span>}
  </div>;
}
