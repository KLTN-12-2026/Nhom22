'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { useAiRequest } from '@/hooks/useAiRequest';
import { AI_STATUS } from '@/lib/remote-contract.mjs';
import { ERROR_GROUP, label } from '@/lib/practice-labels.mjs';
import { RemoteState, EmptyData } from '@/components/remote/Remote';
import { GuardedAction, QuotaMeter } from '@/components/billing/PlanAccess';
import { AiShell } from '@/components/ai/AiShell';
import styles from '@/components/personal/Personal.module.css';

export default function PersonalReviewPage() {
  const router = useRouter();
  const client = useQueryClient();
  const profile = useQuery({ queryKey: ['personal-review'], queryFn: () => apiFetch('/api/v1/practice/personal-review') });
  const request = useAiRequest();
  const [shown, setShown] = useState({});
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const data = profile.data;
  const plan = request.data?.trangThai === 'HOAN_TAT' ? request.data.ketQua : null;

  useEffect(() => {
    if (data?.keHoachId && !request.id) request.resume(data.keHoachId);
  }, [data?.keHoachId]);

  async function makePlan() {
    await request.start('/api/v1/practice/personal-review/plan');
    client.invalidateQueries({ queryKey: ['personal-review'] });
  }

  async function practice() {
    setStarting(true); setError('');
    try {
      const res = await apiFetch('/api/v1/practice/sessions', { method: 'POST', body: JSON.stringify({ loaiBai: 'TONG_HOP', soCau: 10, nguon: 'HO_SO_LOI' }) });
      router.push(`/luyen-tap-lam-bai?id=${res.id}`);
    } catch (e) { setError(e.message); setStarting(false); }
  }

  const max = Math.max(1, ...(data?.nhomLoi || []).map(n => n.soLan));
  return (
    <AiShell section="Luyện tập" title="Ôn riêng từ hồ sơ lỗi" description={`Bài ôn dựng từ chính những lần bạn làm sai trong ${data?.soNgay || 28} ngày qua, không phải đề chung.`}>
        <RemoteState queries={[profile]}>
          {data && (data.theYeu.length === 0 ? (
            <EmptyData>Chưa có lỗi nào trong {data.soNgay} ngày qua. Làm vài bài <Link href="/luyen-tap">luyện tập</Link> để hệ thống hiểu điểm yếu của bạn.</EmptyData>
          ) : (
            <div className={styles.grid}>
              <section className={styles.panel} aria-labelledby="profile-title">
                <h2 id="profile-title">Hồ sơ lỗi của bạn</h2>
                <div className={styles.bars}>
                  {data.nhomLoi.map(n => (
                    <div key={n.nhomLoi} className={styles.bar}>
                      <span>{label(ERROR_GROUP, n.nhomLoi)}</span>
                      <span className={styles.track} aria-hidden="true"><span style={{ width: `${Math.round(n.soLan / max * 100)}%` }} /></span>
                      <span>{n.soLan}</span>
                    </div>
                  ))}
                </div>
                <h3>Từ bạn hay sai</h3>
                <ul className={styles.list}>
                  {data.theYeu.map(t => (
                    <li key={t.theId} className={styles.item}>
                      <div className={styles.spread}><span className={styles.word} lang="en">{t.tu}</span><span className="small muted">{t.soLoi} lần sai · {label(ERROR_GROUP, t.nhomLoiChinh)}</span></div>
                      <span className="small">{t.nghiaVi}</span>
                    </li>
                  ))}
                </ul>
                {data.capNham.length > 0 && <>
                  <h3>Cặp từ hay nhầm</h3>
                  <ul className={styles.list}>
                    {data.capNham.map(c => <li key={c.id} className={styles.item}><span lang="en">{c.the1.tu} / {c.the2.tu}</span><span className="small muted">Nhầm {c.soLanNham} lần</span></li>)}
                  </ul>
                </>}
                {error && <p role="alert" className="notice">{error}</p>}
                <GuardedAction feature="CA_NHAN_HOA" className="btn btn-secondary" onClick={practice} disabled={starting}>
                  {starting ? 'Đang tạo bài…' : 'Luyện 10 câu từ các từ này'}
                </GuardedAction>
              </section>

              <section className={styles.panel} aria-live="polite" aria-labelledby="plan-title">
                <h2 id="plan-title">Bài ôn AI của tuần</h2>
                <QuotaMeter feature="AI_GIAI_THICH" />
                {!plan && !request.busy && (
                  <div className={styles.lock}>
                    <p>AI đọc hồ sơ lỗi ở bên trái, chỉ ra vì sao bạn hay sai và soạn vài câu hỏi bằng chính các từ đó. Mỗi tuần một bài.</p>
                    <GuardedAction feature="CA_NHAN_HOA" onClick={makePlan} disabled={!data.coTheTaoKeHoach && !!data.coQuyen}>
                      {data.keHoachId ? 'Xem bài ôn tuần này' : 'Soạn bài ôn tuần này'}
                    </GuardedAction>
                  </div>
                )}
                {request.error && <p role="alert" className="notice">{request.error}</p>}
                {request.data && !plan && <p role="status">{AI_STATUS[request.data.trangThai]}</p>}
                {plan && <>
                  {request.data.moPhong && <p className="small muted">Nhà cung cấp mô phỏng</p>}
                  <p>{plan.nhanXet}</p>
                  <ul className={styles.list}>
                    {plan.trongTam.map(t => <li key={t.tu} className={styles.item}><span className={styles.word} lang="en">{t.tu}</span><span>{t.vanDe}</span><span className="small muted">{t.cachOn}</span></li>)}
                  </ul>
                  <h3>Câu hỏi riêng cho bạn</h3>
                  <ol className={styles.list}>
                    {plan.baiTap.map((b, i) => (
                      <li key={i} className={styles.item}>
                        <span>{i + 1}. {b.cauHoi}</span>
                        {shown[i] ? <span className="small"><strong>{b.dapAn}</strong> · {b.giaiThich}</span>
                          : <button type="button" className="btn btn-quiet btn-sm" onClick={() => setShown(s => ({ ...s, [i]: true }))}>Xem đáp án</button>}
                      </li>
                    ))}
                  </ol>
                  <p className="notice notice-info">{plan.loiKhuyen}</p>
                </>}
              </section>
            </div>
          ))}
        </RemoteState>
    </AiShell>
  );
}
