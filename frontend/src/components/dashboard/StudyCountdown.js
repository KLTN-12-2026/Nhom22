'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { GOAL_REVIEWS, localMinutes, msToNextMinute, studyCountdown } from '@/lib/study-countdown.mjs';
import styles from './StudyCountdown.module.css';

function useMinuteClock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    let timer;
    const tick = () => {
      const d = new Date();
      setNow(d);
      timer = setTimeout(tick, msToNextMinute(d));
    };
    tick();
    const onVisible = () => { if (!document.hidden) { clearTimeout(timer); tick(); } };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, []);
  return now;
}

export function StudyCountdown({ soLuot = 0, done = false }) {
  const now = useMinuteClock();
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => apiFetch('/api/v1/me') });
  const { data: settings } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: () => apiFetch('/api/v1/me/notification-settings'),
    retry: false
  });
  if (!now || !settings?.nhacHoc || !settings?.gioNhac) return null;
  const info = studyCountdown({
    gioNhac: settings.gioNhac,
    nowMinutes: localMinutes(now, me?.muiGio || 'Asia/Ho_Chi_Minh'),
    done: done || soLuot >= GOAL_REVIEWS
  });
  if (!info) return null;
  return (
    <div className={styles.bar} data-state={info.state} role="status" aria-live="polite">
      <span className={styles.clock} aria-hidden="true">{info.at}</span>
      <span className={styles.text}>
        <strong>{info.title}</strong>
        <span>
          {info.detail}
          {info.state !== 'done' && ` Đã ôn ${Math.min(soLuot, GOAL_REVIEWS)}/${GOAL_REVIEWS} lượt để giữ chuỗi.`}
        </span>
      </span>
      <Link className={`${styles.edit} touch-link`} href="/ca-nhan/thong-bao">Đổi giờ</Link>
    </div>
  );
}
