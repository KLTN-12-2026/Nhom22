'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { EmptyData } from '@/components/remote/Remote';
import { AiShell } from '@/components/ai/AiShell';
import styles from '@/components/personal/Personal.module.css';

const waiting = c => c && ['CHO', 'DANG_XU_LY'].includes(c.trangThaiCho);

export default function ConversationPage() {
  const client = useQueryClient();
  const { of } = usePlanAccess();
  const access = of('HOI_THOAI_AI');
  const allowed = !!access && !access.locked;
  const [id, setId] = useState(null);
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const list = useQuery({ queryKey: ['conversations'], enabled: allowed, queryFn: () => apiFetch('/api/v1/ai/conversations'), refetchInterval: 15000 });
  const conv = useQuery({
    queryKey: ['conversation', id],
    enabled: allowed && !!id,
    queryFn: () => apiFetch(`/api/v1/ai/conversations/${encodeURIComponent(id)}`),
    refetchInterval: q => waiting(q.state.data) ? 3000 : false
  });
  const c = conv.data;

  async function call(fn) {
    setSending(true); setError('');
    try { await fn(); client.invalidateQueries({ queryKey: ['service-quota'] }); client.invalidateQueries({ queryKey: ['conversations'] }); }
    catch (e) { setError(e.message); }
    finally { setSending(false); }
  }
  const start = () => call(async () => {
    const res = await apiFetch('/api/v1/ai/conversations', { method: 'POST', body: JSON.stringify({ chuDe: topic.trim() || null }) });
    client.setQueryData(['conversation', res.id], res); setId(res.id); setTopic('');
    client.invalidateQueries({ queryKey: ['conversations'] });
  });
  const send = event => {
    event.preventDefault();
    call(async () => {
      const res = await apiFetch(`/api/v1/ai/conversations/${encodeURIComponent(id)}/messages`, { method: 'POST', body: JSON.stringify({ noiDung: message.trim() }) });
      client.setQueryData(['conversation', id], res); setMessage('');
    });
  };

  const used = new Set(c?.tuDaDung || []);
  return (
    <AiShell title="Hội thoại AI" description="Trò chuyện tiếng Anh với AI. AI dùng đúng các từ bạn đang học và nhận xét từng câu bạn viết." quota="HOI_THOAI">
        {access && access.locked ? (
          <div className={styles.lock}>
            <p>Gói Premium mở luyện hội thoại: AI chọn các từ bạn đang học, gợi bạn dùng chúng trong câu trả lời và chữa từng tin nhắn.</p>
            <GuardedAction feature="HOI_THOAI_AI">Mở hội thoại AI</GuardedAction>
          </div>
        ) : (
          <div className={styles.grid}>
            <section className={styles.panel}>
              <div className="field">
                <label className="field-label" htmlFor="topic">Chủ đề (không bắt buộc)</label>
                <div className={styles.row}>
                  <input id="topic" className="input" maxLength={100} value={topic} onChange={e => setTopic(e.target.value)} placeholder="Đi làm, du lịch, phỏng vấn…" />
                  <GuardedAction feature="HOI_THOAI" onClick={start} disabled={sending}>Bắt đầu cuộc mới</GuardedAction>
                </div>
              </div>
              {error && <p role="alert" className="notice">{error}</p>}
              <h2>Cuộc trò chuyện gần đây</h2>
              {list.data?.length ? (
                <ul className={styles.list}>
                  {list.data.map(h => <li key={h.id}><button type="button" className="btn btn-quiet" onClick={() => setId(h.id)} aria-current={h.id === id || undefined}>{h.chuDe} · {h.soLuot} lượt</button></li>)}
                </ul>
              ) : <EmptyData>Chưa có cuộc trò chuyện nào.</EmptyData>}
            </section>

            <section className={styles.panel} aria-live="polite">
              {!c ? <EmptyData>Chọn hoặc bắt đầu một cuộc trò chuyện.</EmptyData> : <>
                <div className={styles.spread}><h2>{c.chuDe}</h2><span className="small muted">{c.soLuotNguoiHoc}/{c.soLuotToiDa} lượt của bạn{c.moPhong ? ' · mô phỏng' : ''}</span></div>
                <div className={styles.chips} aria-label="Từ mục tiêu">
                  {c.tuMucTieu.map(t => <span key={t.theId} className={styles.chip} data-used={used.has(t.tu) || undefined} title={t.nghiaVi} lang="en">{t.tu}</span>)}
                </div>
                <div className={styles.chat}>
                  {c.luot.map(l => (
                    <div key={l.thuTu} className={styles.bubble} data-vai={l.vai}>
                      <p lang="en">{l.noiDung}</p>
                      {l.nhanXet && <p className={styles.note}>Nhận xét: {l.nhanXet}</p>}
                    </div>
                  ))}
                  {waiting(c) && <p role="status" className="small muted">AI đang trả lời…</p>}
                  {['LOI', 'KHONG_XAC_DINH'].includes(c.trangThaiCho) && <p role="alert" className="notice">AI chưa trả lời được ({c.maLoiCho || c.trangThaiCho}), lượt đã được hoàn lại. Hãy gửi lại tin nhắn.</p>}
                </div>
                <form className={styles.row} onSubmit={send}>
                  <input className="input" lang="en" maxLength={500} required value={message} onChange={e => setMessage(e.target.value)} placeholder="Viết câu trả lời bằng tiếng Anh…" aria-label="Tin nhắn" />
                  <button className="btn btn-primary" type="submit" disabled={sending || waiting(c) || c.soLuotNguoiHoc >= c.soLuotToiDa}>Gửi</button>
                </form>
              </>}
            </section>
          </div>
        )}
    </AiShell>
  );
}
