'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { EmptyData } from '@/components/remote/Remote';
import { AiShell } from '@/components/ai/AiShell';
import { Icon } from '@/components/ui';
import { dictateEnglish, recognitionType, speakEnglish } from '@/lib/speech';
import personal from '@/components/personal/Personal.module.css';
import styles from './page.module.css';

const noSubscribe = () => () => {};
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
  const [scenario, setScenario] = useState('');
  const [listening, setListening] = useState(false);
  const canDictate = useSyncExternalStore(noSubscribe, () => !!recognitionType(), () => false);
  const recognition = useRef(null);
  useEffect(() => () => recognition.current?.abort(), []);
  const scenarios = useQuery({ queryKey: ['conversation-scenarios'], enabled: allowed, queryFn: () => apiFetch('/api/v1/ai/conversations/scenarios'), staleTime: Infinity });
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
    const res = await apiFetch('/api/v1/ai/conversations', { method: 'POST', body: JSON.stringify({ chuDe: scenario ? null : topic.trim() || null, tinhHuong: scenario || null }) });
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
  const dictate = () => {
    if (listening) { recognition.current?.stop(); return; }
    setError('');
    recognition.current = dictateEnglish({
      onText: text => setMessage(current => `${current} ${text}`.trim().slice(0, 500)),
      onEnd: () => setListening(false),
      onError: code => setError(code === 'not-allowed' ? 'Trình duyệt chưa được phép dùng micro.' : 'Không nghe rõ, hãy thử lại hoặc gõ câu trả lời.')
    });
    setListening(!!recognition.current);
  };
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
                <label className="field-label" htmlFor="scenario">Tình huống</label>
                <select id="scenario" className="input" value={scenario} onChange={e => setScenario(e.target.value)}>
                  <option value="">Trò chuyện tự do</option>
                  {scenarios.data?.map(s => <option key={s.tinhHuong} value={s.tinhHuong}>{s.ten}</option>)}
                </select>
                {scenario ? (
                  <ul className={styles.preview}>{scenarios.data?.find(s => s.tinhHuong === scenario)?.nhiemVu.map(n => <li key={n}>{n}</li>)}</ul>
                ) : <>
                  <label className="field-label" htmlFor="topic">Chủ đề (không bắt buộc)</label>
                  <input id="topic" className="input" maxLength={100} value={topic} onChange={e => setTopic(e.target.value)} placeholder="Đi làm, du lịch, phỏng vấn…" />
                </>}
                <GuardedAction feature="HOI_THOAI" onClick={start} disabled={sending}>Bắt đầu cuộc mới</GuardedAction>
              </div>
              {error && <p role="alert" className="notice notice-danger">{error}</p>}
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
                {c.nhiemVu?.length > 0 && (
                  <div className={styles.missions} aria-live="polite">
                    <strong>Nhiệm vụ {c.nhiemVu.filter(n => n.dat).length}/{c.nhiemVu.length}</strong>
                    <ul>{c.nhiemVu.map(n => <li key={n.noiDung} data-done={n.dat || undefined}><span aria-hidden="true">{n.dat ? '✓' : '○'}</span> {n.noiDung}<span className="sr-only">{n.dat ? ' (đã xong)' : ' (chưa xong)'}</span></li>)}</ul>
                  </div>
                )}
                <div className={styles.log}>
                  {c.luot.map(l => (
                    <div key={l.thuTu} className={styles.turn} data-vai={l.vai}>
                      <span className={styles.who}>{l.vai === 'NGUOI_HOC' ? 'Bạn' : 'Người dẫn'}</span>
                      <p className={styles.said} lang={l.ngonNgu || 'en'}>{l.noiDung}</p>
                      {l.vai === 'AI' && l.ngonNgu !== 'vi' && <button type="button" className={`btn btn-quiet btn-sm ${styles.play}`} onClick={() => speakEnglish(l.noiDung)}><Icon name="volume" /> Nghe</button>}
                      {l.nhanXet && <p className={styles.fix}>{l.nhanXet}</p>}
                      {l.tuDungSai?.length > 0 && <p className={styles.fix}>Dùng chưa đúng: <strong lang="en">{l.tuDungSai.join(', ')}</strong>. Đã ghi vào hồ sơ lỗi để ôn lại.</p>}
                    </div>
                  ))}
                  {waiting(c) && <p role="status" className={styles.wait}>Đang soạn câu trả lời…</p>}
                  {['LOI', 'KHONG_XAC_DINH'].includes(c.trangThaiCho) && <p role="alert" className="notice notice-danger">Chưa nhận được câu trả lời ({c.maLoiCho || c.trangThaiCho}), lượt của bạn đã được hoàn lại. Hãy gửi lại tin nhắn.</p>}
                </div>
                <form className={styles.composer} onSubmit={send}>
                  <input className="input" lang="en" maxLength={500} required value={message} onChange={e => setMessage(e.target.value)} placeholder="Viết câu trả lời bằng tiếng Anh…" aria-label="Tin nhắn" />
                  {canDictate && <button type="button" className="btn btn-secondary" onClick={dictate} aria-pressed={listening}><Icon name="mic" /> {listening ? 'Dừng nghe' : 'Nói'}</button>}
                  <button className="btn btn-primary" type="submit" disabled={sending || waiting(c) || c.soLuotNguoiHoc >= c.soLuotToiDa}>Gửi</button>
                </form>
                {canDictate && <p className={styles.voiceNote}>Nút “Nói” dùng nhận giọng của trình duyệt; âm thanh có thể được gửi tới nhà cung cấp trình duyệt. Hãy xem lại chữ trước khi gửi.</p>}
              </>}
            </section>
          </div>
        )}
    </AiShell>
  );
}
