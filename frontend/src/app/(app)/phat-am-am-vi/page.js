'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import { RemoteState } from '@/components/remote/Remote';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { Icon } from '@/components/ui';
import styles from '@/components/personal/Personal.module.css';
import own from './page.module.css';

const DAYS = [7, 30, 90];

export default function PhonemePage() {
  const { of } = usePlanAccess();
  const access = of('PHAT_AM_CHUYEN_SAU');
  const allowed = !!access && !access.locked;
  const [days, setDays] = useState(30);
  const [picked, setPicked] = useState(null);
  const progress = useQuery({ queryKey: ['phonemes', days], enabled: allowed, queryFn: () => apiFetch(`/api/v1/pronunciation/phonemes?soNgay=${days}`) });
  const drill = useQuery({ queryKey: ['phoneme-drill', picked], enabled: allowed && !!picked, queryFn: () => apiFetch(`/api/v1/pronunciation/phonemes/drill?amVi=${encodeURIComponent(picked)}`) });

  return (
    <div className={`page ${styles.page}`}>
      <article className="sheet" aria-labelledby="page-title">
        <div className="form-head">
          <div className="form-code"><span>Phát âm</span><span>Premium</span></div>
          <h1 id="page-title">Phát âm từng âm</h1>
          <p>Mỗi lần chấm, điểm được tách tới từng âm. Trang này gom lại để chỉ ra âm bạn yếu và từ nên luyện lại.</p>
        </div>
        {access && access.locked ? (
          <div className={styles.lock}>
            <p>Gói Premium theo dõi điểm từng âm (θ, ð, r, l, æ…), so với kỳ trước và gợi ý từ của chính bạn để luyện âm yếu.</p>
            <GuardedAction feature="PHAT_AM_CHUYEN_SAU">Mở theo dõi phát âm</GuardedAction>
          </div>
        ) : !allowed ? <p role="status">Đang tải dữ liệu…</p> : (
          <RemoteState queries={[progress]}>
            <div className={own.toolbar}>
              <div className={own.seg} role="group" aria-label="Khoảng thời gian">
                {DAYS.map(d => <button key={d} type="button" aria-pressed={d === days} onClick={() => setDays(d)}>{d} ngày</button>)}
              </div>
              <Link href="/phat-am" className="btn btn-secondary btn-sm"><Icon name="mic" />Chấm phát âm</Link>
            </div>
            {progress.data?.moPhong && <p className="small muted">Có kết quả từ nhà cung cấp mô phỏng trong khoảng này.</p>}
            {progress.data && (progress.data.amVi.length === 0 ? (
              <div className={own.empty}>
                <span className={own.emptyIcon}><Icon name="mic" /></span>
                <b>Chưa có lần chấm nào trong {days} ngày</b>
                <p>Chấm phát âm vài từ, hệ thống sẽ tách điểm tới từng âm (θ, ð, r, l, æ…) và chỉ ra âm bạn cần luyện.</p>
                <Link href="/phat-am" className="btn btn-primary"><Icon name="mic" />Chấm phát âm ngay</Link>
              </div>
            ) : (
              <div className={styles.grid}>
                <section className={styles.panel}>
                  <h2>Điểm theo âm (thấp nhất trước)</h2>
                  <ul className={styles.list}>
                    {progress.data.amVi.map(a => (
                      <li key={a.amVi} className={styles.item}>
                        <div className={styles.spread}>
                          <span className={styles.word}>/{a.amVi}/</span>
                          <span>{a.diemTrungBinh} điểm · {a.soLan} lần{a.thayDoi != null && <> · {a.thayDoi >= 0 ? '+' : ''}{a.thayDoi}</>}</span>
                        </div>
                        {a.yeu && <span className="stamp stamp-warning">Âm yếu</span>}
                        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setPicked(a.amVi)}>Luyện âm này</button>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className={styles.panel} aria-live="polite">
                  <h2>{picked ? `Luyện /${picked}/` : 'Chọn một âm để luyện'}</h2>
                  {picked && <RemoteState queries={[drill]}>
                    {drill.data && <>
                      {drill.data.meo && <p className="notice notice-info">{drill.data.meo}</p>}
                      <ul className={styles.list}>
                        {drill.data.tu.map(t => (
                          <li key={t.theId} className={styles.item}>
                            <div className={styles.spread}><span className={styles.word} lang="en">{t.tu}</span><span className="small muted">Trung bình {t.diemTrungBinh} · thấp nhất {t.diemThapNhat}</span></div>
                            <Link href="/phat-am">Chấm lại ở trang Phát âm</Link>
                          </li>
                        ))}
                      </ul>
                    </>}
                  </RemoteState>}
                </section>
              </div>
            ))}
          </RemoteState>
        )}
      </article>
    </div>
  );
}
