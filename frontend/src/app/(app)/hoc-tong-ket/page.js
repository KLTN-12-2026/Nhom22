'use client';
import { learningTodayQuery } from '@/lib/learning-today';
import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Button, EmptyState } from '@/components/ui';
import { MucStampArt } from '@/components/mascot/LearningArtwork';
import { fx } from '@/lib/fx';
import { mucActivity, mucCelebrate, mucSay } from '@/lib/mascot.mjs';
import styles from './page.module.css';

const RATING = { QUEN: 'Quên', KHO: 'Khó', NHO: 'Nhớ', DE: 'Dễ' };
const SRS_STATE = { MOI: 'Mới', DANG_HOC: 'Đang học', ON_TAP: 'Ôn tập', HOC_LAI: 'Học lại', TAM_NGUNG: 'Tạm ngưng' };
const currentTime = () => Date.now();

function until(iso) {
  if (!iso) return 'chưa có lịch';
  const mins = Math.round((Date.parse(iso) - currentTime()) / 60000);
  if (mins <= 0) return 'đã đến hạn';
  if (mins < 60) return `sau ${mins} phút`;
  if (mins < 1440) return `sau ${Math.round(mins / 60)} giờ`;
  return `sau ${Math.round(mins / 1440)} ngày`;
}

function SummaryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const queryClient = useQueryClient();
  const [practiceError, setPracticeError] = useState('');

  const { data: session, isLoading, error } = useQuery({
    queryKey: ['session-summary', id],
    queryFn: () => apiFetch(`/api/v1/learning/sessions/${id}`),
    enabled: !!id
  });

  const ended = session?.trangThai === 'KET_THUC';

  const { data: summary, error: summaryError, refetch: refetchSummary } = useQuery({
    queryKey: ['session-finish', id],
    queryFn: () => apiFetch(`/api/v1/learning/sessions/${id}/finish`, { method: 'POST' }),
    enabled: !!id && ended,
    staleTime: Infinity,
    retry: false
  });

  const { data: today, error: todayError } = useQuery({
    ...learningTodayQuery(),
    enabled: !!summary
  });

  const sheetRef = useRef(null);
  const streakRef = useRef(null);
  const celebrated = useRef(false);
  const streakPlayed = useRef(false);

  useEffect(() => {
    if (!summary || celebrated.current || !sheetRef.current) return;
    celebrated.current = true;
    sheetRef.current.querySelectorAll('[data-count]').forEach(el => fx.countUp(el, el.dataset.count));
    if (summary.soLuot > 0) fx.celebrate();
    const hard = summary.tuCanLuyen?.[0];
    if (summary.soLuot > 0) {
      if (hard) mucSay(`“${hard.tu}” còn làm bạn vấp. Luyện riêng mấy từ khó 2 phút cho chắc nhé?`, 'wave', 12000, { topic: 'after-session', priority: 'high', actions: [{ label: 'Luyện từ khó', href: '/luyen-tap?nguon=SO_TAY' }, { label: 'Để sau', dismiss: true }] });
      else mucCelebrate(`Xong ${summary.soLuot} lượt mà không vấp thẻ nào! 🎉`, 6000);
    }
    mucActivity('session');
  }, [summary]);

  useEffect(() => {
    if (!today?.homNayDaTinhChuoi || streakPlayed.current || !summary?.soLuot) return;
    streakPlayed.current = true;
    const timer = setTimeout(() => { fx.play('streak'); fx.pop(streakRef.current); }, 1400);
    return () => clearTimeout(timer);
  }, [today, summary]);

  const finishMutation = useMutation({
    mutationFn: () => apiFetch(`/api/v1/learning/sessions/${id}/finish`, { method: 'POST' }),
    onSuccess: (result) => {
      queryClient.setQueryData(['session-finish', id], result);
      queryClient.setQueryData(['session-summary', id], (old) => (old ? { ...old, trangThai: result.trangThai } : old));
      queryClient.invalidateQueries({ queryKey: ['learning-today'] });
    }
  });

  const practiceMutation = useMutation({
    mutationFn: (theIds) => apiFetch('/api/v1/practice/sessions', {
      method: 'POST',
      body: JSON.stringify({ loaiBai: 'NHAP_TU_THEO_NGHIA', soCau: 20, theIds })
    }),
    onSuccess: (res) => router.push(`/luyen-tap-lam-bai?id=${res.id}`),
    onError: (err) => setPracticeError(err.message || 'Chưa tạo được bài luyện.')
  });

  if (!id) return <EmptyState className="page sheet missing-session" role="alert" heading="h1" title="Thiếu mã phiên học." action={{ href: '/hom-nay', label: 'Về trang Hôm nay' }} />;
  if (isLoading) return <div className={styles.state} role="status">Đang tải kết quả…</div>;
  if (error) {
    return (
      <div className={styles.state} role="alert">
        {error.status === 404 ? 'Không tìm thấy phiên học.' : error.message} <Link href="/luyen-tap">Chọn bài học khác</Link>
      </div>
    );
  }

  if (session?.trangThai === 'DANG_HOC') {
    return (
      <div className="page page-grid">
        <section className="sheet">
          <div className={styles.head}>
            <div className={styles.kicker}><span>Tổng kết phiên</span><span>&bull;</span><span>Đang học</span></div>
            <h1>Phiên này chưa kết thúc</h1>
            <p>Học tiếp để chấm các thẻ còn lại, hoặc kết thúc ngay. Các thẻ đã chấm vẫn được lưu.</p>
          </div>
          <div className={styles.row}>
            <Button variant="accent" onClick={() => router.push(`/hoc-phien?id=${id}`)}>Học tiếp</Button>
            <Button variant="secondary" onClick={() => finishMutation.mutate()} disabled={finishMutation.isPending}>
              {finishMutation.isPending ? 'Đang kết thúc…' : 'Kết thúc phiên'}
            </Button>
          </div>
          {finishMutation.isError && <p className={`notice notice-danger ${styles.error}`} role="alert">{finishMutation.error.message}</p>}
        </section>
      </div>
    );
  }

  const t = summary;
  if (summaryError) {
    return (
      <div className={styles.state} role="alert">
        Chưa tải được tổng kết: {summaryError.message} <Button variant="secondary" onClick={() => refetchSummary()}>Thử lại</Button>
      </div>
    );
  }
  if (!t) return <div className={styles.state} role="status">Đang tải tổng kết…</div>;

  const giay = Math.round((t.thoiGian || 0) / 1000);

  const maxRate = Math.max(1, t.theoDanhGia.QUEN, t.theoDanhGia.KHO, t.theoDanhGia.NHO, t.theoDanhGia.DE);

  return (
    <div className="page page-grid with-side">
      <section ref={sheetRef} className="sheet">
        <div className={styles.summaryHead}>
          <div className={styles.head}>
            <div className={styles.kicker}><span>Tổng kết phiên</span><span>&bull;</span><span>{t.chieuHoc === 'EN_VI' ? 'Anh → Việt' : 'Việt → Anh'}</span></div>
            <h1>{t.soLuot ? `Bạn đã ôn ${t.soThe} thẻ` : 'Phiên kết thúc khi chưa chấm thẻ nào'}</h1>
            <p>{t.boTheTen}{t.soChuaTraLoi ? ` · ${t.soChuaTraLoi} thẻ chưa chấm lần nào` : ''}</p>
          </div>
          {t.soLuot > 0 && <MucStampArt />}
        </div>

        <dl className={styles.metrics}>
          <div className={styles.metric}><dt>Lượt chấm</dt><dd><span data-count={t.soLuot}>{t.soLuot}</span> <small>lượt</small></dd></div>
          <div className={styles.metric}><dt>Thẻ khác nhau</dt><dd><span data-count={t.soThe}>{t.soThe}</span> <small>thẻ</small></dd></div>
          <div className={styles.metric}><dt>Từ mới</dt><dd><span data-count={t.soTheMoi}>{t.soTheMoi}</span> <small>từ</small></dd></div>
          <div className={styles.metric}><dt>Thời gian trả lời · quỹ {t.quyThoiGian} phút</dt><dd><span data-count={Math.floor(giay / 60)}>{Math.floor(giay / 60)}</span> <small>phút {giay % 60} giây</small></dd></div>
        </dl>

        <div className={styles.section}>
          <h2>Mức bạn đã chọn</h2>
          <div className={styles.rates}>
            {['QUEN', 'KHO', 'NHO', 'DE'].map(r => (
              <div key={r} className={styles.rate}>
                <span>{RATING[r]}</span>
                <div className={styles.bar} aria-hidden="true"><span style={{ '--v': t.theoDanhGia[r] / maxRate }} /></div>
                <span>{t.theoDanhGia[r]}</span>
              </div>
            ))}
          </div>
        </div>

        {t.tuCanLuyen?.length > 0 && (
          <div className={styles.section}>
            <h2>Từ cần luyện thêm</h2>
            <ul className={styles.list}>
              {t.tuCanLuyen.map((w, i) => (
                <li key={w.theId} className={styles.hard}>
                  <span className={styles.no}>{i + 1}</span>
                  <div className={styles.word}><strong lang="en">{w.tu}</strong><span>{w.nghiaVi}</span></div>
                  <div className={styles.marks}>
                    {w.danhGia.map((r, k) => <span key={k} className={styles.mark}>{RATING[r] || r}</span>)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div data-tour="next-review" className={styles.section}>
          <h2>Lần ôn tiếp theo</h2>
          <ul className={styles.list}>
            {t.lichTiepTheo?.length > 0 ? t.lichTiepTheo.map((w, i) => (
              <li key={w.theId} className={styles.next}>
                <span className={styles.no}>{i + 1}</span>
                <div className={styles.word}>
                  <strong lang="en">{w.tu}</strong>
                  <span>{SRS_STATE[w.trangThai] || w.trangThai}{w.hanOnAt ? ` · ${new Date(w.hanOnAt).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</span>
                </div>
                <div className={styles.when}>{until(w.hanOnAt)}</div>
              </li>
            )) : <li className={styles.none}>Chưa có thẻ nào được chấm.</li>}
          </ul>
        </div>

        <div className={`${styles.actions} cta-dock`}>
          <Button variant="primary" onClick={() => router.push('/hom-nay')}>Về trang Hôm nay</Button>
          <Button variant="secondary" onClick={() => router.push('/luyen-tap')}>Làm bài luyện</Button>
        </div>
      </section>

      <aside className={styles.side}>
        <section className={styles.panel}>
          <h2>Chuỗi ngày học</h2>
          <div className={styles.streak}><span ref={streakRef}>{today?.chuoiNgay ?? '—'}</span><span>ngày liên tiếp</span></div>
          <p>
            {todayError
              ? 'Chưa tải được chuỗi ngày.'
              : !today
                ? 'Đang tải chuỗi ngày…'
                : today.homNayDaTinhChuoi
                  ? 'Hôm nay đã được tính vào chuỗi.'
                  : `Hôm nay chưa được tính. Cần ít nhất ${today.luotToiThieuChuoi} lượt ôn trong ngày.`}
          </p>
        </section>

        <section className={styles.panel}>
          <h2>Gợi ý tiếp theo</h2>
          {t.tuCanLuyen?.length > 0 ? (
            <>
              <p>Bạn chọn Quên hoặc Khó với {t.tuCanLuyen.length} từ. Gõ lại từ theo nghĩa giúp nhớ chắc hơn. Trả lời sai trong bài luyện thì từ đã ôn theo ngày được hỏi lại trong 24 giờ.</p>
              <Button
                variant="secondary"
                disabled={practiceMutation.isPending}
                onClick={() => { setPracticeError(''); practiceMutation.mutate(t.tuCanLuyen.map(w => w.theId)); }}
              >
                {practiceMutation.isPending ? 'Đang tạo bài luyện…' : `Luyện ${t.tuCanLuyen.length} từ này`}
              </Button>
              {practiceError && <p className="notice notice-danger" role="alert">{practiceError}</p>}
            </>
          ) : (
            <p>{t.soLuot ? 'Không có từ nào cần luyện thêm. Quay lại khi có thẻ đến hạn.' : 'Bắt đầu một phiên mới khi bạn sẵn sàng.'}</p>
          )}
        </section>
      </aside>
    </div>
  );
}

export default function SummaryPage() {
  return (
    <Suspense fallback={<div className={styles.state} role="status">Đang tải…</div>}>
      <SummaryContent />
    </Suspense>
  );
}
