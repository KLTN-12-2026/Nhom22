'use client';
import { useEffect, useEffectEvent, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { useMe } from '@/hooks/useMe';
import { Button } from '@/components/ui';
import { pendingSessions, sendOutbox } from '@/lib/review-outbox.mjs';

const RETRY_MS = 15000;
const post = (sessionId, body) => apiFetch(`/api/v1/learning/sessions/${sessionId}/reviews`, { method: 'POST', body: JSON.stringify(body) });

export function OutboxSync() {
  const pathname = usePathname();
  const client = useQueryClient();
  const { data: me } = useMe();
  const [state, setState] = useState({ waiting: 0, rejected: 0 });
  const userId = me?.id;
  const inSession = pathname === '/hoc-phien';

  const run = useEffectEvent(async () => {
    let waiting = 0;
    let rejected = 0;
    let sent = false;
    for (const sessionId of pendingSessions(userId)) {
      const result = await sendOutbox(sessionId, { userId, send: post, onSent: () => { sent = true; } });
      waiting += result.waiting;
      rejected += result.rejected;
    }
    if (sent || rejected) {
      client.invalidateQueries({ queryKey: ['learning-today'] });
      client.invalidateQueries({ queryKey: ['session'] });
    }
    setState(current => ({ waiting, rejected: current.rejected + rejected }));
  });

  useEffect(() => {
    if (!userId || inSession) return undefined;
    const attempt = () => { if (navigator.onLine) run(); };
    const first = setTimeout(attempt, 0);
    const timer = setInterval(attempt, RETRY_MS);
    window.addEventListener('online', attempt);
    return () => { clearTimeout(first); clearInterval(timer); window.removeEventListener('online', attempt); };
  }, [userId, inSession, pathname]);

  if (inSession || (!state.waiting && !state.rejected)) return null;
  return (
    <div className="notice notice-warning outbox-notice" role="status">
      {state.waiting > 0 && <p>{state.waiting} kết quả chấm đang giữ trên máy, sẽ tự gửi khi kết nối lại.</p>}
      {state.rejected > 0 && (
        <>
          <p>{state.rejected} kết quả chấm lúc mất mạng không được máy chủ nhận (phiên đã kết thúc hoặc thẻ đã đổi). Các thẻ đó sẽ được hỏi lại theo lịch hiện tại.</p>
          <Button type="button" variant="quiet" className="btn-sm" onClick={() => setState(current => ({ ...current, rejected: 0 }))}>Đã hiểu</Button>
        </>
      )}
    </div>
  );
}
