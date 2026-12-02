'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { EmptyData } from '@/components/remote/Remote';
import { AiShell } from '@/components/ai/AiShell';
import personal from '@/components/personal/Personal.module.css';
import styles from './page.module.css';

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
    <AiShell title="Hội thoại AI" description="Luyện nói chuyện bằng tiếng Anh với các từ bạn đang học; mỗi câu bạn viết đều có nhận xét." quota="HOI_THOAI">
        {access && access.locked ? (
          <div className={personal.lock}>
            <p>Gói Premium mở luyện hội thoại: hệ thống chọn các từ bạn đang học, gợi bạn dùng chúng trong câu trả lời và chữa từng tin nhắn.</p>
            <GuardedAction feature="HOI_THOAI_AI">Mở hội thoại AI</GuardedAction>
          </div>
        ) : (
          <div className={styles.layout}>
            <aside className={styles.side}>
              <div className={styles.start}>
                <label className="field-label" htmlFor="topic">Chủ đề (không bắt buộc)</label>
                <input id="topic" className="input" maxLength={100} value={topic} onChange={e => setTopic(e.target.value)} placeholder="Đi làm, du lịch, phỏng vấn…" />
                <GuardedAction feature="HOI_THOAI" onClick={start} disabled={sending}>Bắt đầu cuộc mới</GuardedAction>
              </div>
              {error && <p role="alert" className="notice">{error}</p>}
              <h2>Gần đây</h2>
              {list.data?.length ? (
                <ul className={styles.history}>
                  {list.data.map(h => <li key={h.id}><button type="button" onClick={() => setId(h.id)} aria-current={h.id === id || undefined}>{h.chuDe}<small>{h.soLuot} lượt</small></button></li>)}
                </ul>
              ) : <EmptyData>Chưa có cuộc trò chuyện nào.</EmptyData>}
            </aside>

            <section className={styles.thread} aria-live="polite">
              {!c ? <p className={styles.blank}>Chọn một cuộc trò chuyện bên cạnh hoặc bắt đầu cuộc mới.</p> : <>
                <div className={styles.head}>
                  <div className={styles.headRow}>
                    <h2>{c.chuDe}</h2>
                    <span className={styles.count}>{c.soLuotNguoiHoc}/{c.soLuotToiDa} lượt của bạn{c.moPhong ? ' · bản mô phỏng' : ''}</span>
                  </div>
                  <div className={styles.chips} aria-label="Từ nên dùng">
                    {c.tuMucTieu.map(t => <span key={t.theId} className={styles.chip} data-used={used.has(t.tu) || undefined} title={t.nghiaVi} lang="en">{t.tu}</span>)}
                  </div>
                </div>
                <div className={styles.log}>
                  {c.luot.map(l => (
                    <div key={l.thuTu} className={styles.turn} data-vai={l.vai}>
                      <span className={styles.who}>{l.vai === 'NGUOI_HOC' ? 'Bạn' : 'Người dẫn'}</span>
                      <p className={styles.said} lang="en">{l.noiDung}</p>
                      {l.nhanXet && <p className={styles.fix}>{l.nhanXet}</p>}
                    </div>
                  ))}
                  {waiting(c) && <p role="status" className={styles.wait}>Đang soạn câu trả lời…</p>}
                  {['LOI', 'KHONG_XAC_DINH'].includes(c.trangThaiCho) && <p role="alert" className="notice">Chưa nhận được câu trả lời ({c.maLoiCho || c.trangThaiCho}), lượt của bạn đã được hoàn lại. Hãy gửi lại tin nhắn.</p>}
                </div>
                <form className={styles.composer} onSubmit={send}>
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
