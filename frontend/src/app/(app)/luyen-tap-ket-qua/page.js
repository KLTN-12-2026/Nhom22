'use client';
import { BlankAnswerNote } from '@/components/practice/BlankAnswerNote';
import { useEffect, useRef, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Button, EmptyState, Icon } from '@/components/ui';
import { AiMistakeExplain } from '@/components/practice/AiMistakeExplain';
import { fx } from '@/lib/fx';
import { mucActivity, mucCelebrate, mucSay } from '@/lib/mascot.mjs';
import { ERROR_GROUP, PRACTICE_TYPE, SKILL, label, splitBlank } from '@/lib/practice-labels.mjs';
import styles from './page.module.css';

function BlankSentence({ sentence }) {
  const [before, after] = splitBlank(sentence);
  if (after === null) return before;
  return <>{before}<span className={styles.blank}>?</span>{after}</>;
}

function Prompt({ r }) {
  const d = r.deBai || {};
  if (r.loaiCau === 'CHON_NGHIA') return <div className={styles.word}>{d.tu}</div>;
  if (r.loaiCau === 'CHON_TU' || r.loaiCau === 'NHAP_TU_THEO_NGHIA') return <div className={styles.strong}>{d.nghiaVi}</div>;
  if (r.loaiCau === 'NGHE_VIET') return <div className={styles.strong}>Nghe và viết lại từ{d.tuLoai ? ` (${d.tuLoai})` : ''}</div>;
  if (r.loaiCau === 'GHEP_TU') return <div className={styles.strong}>Ghép {d.cotTrai?.length || 0} từ với nghĩa</div>;
  if (d.cau) return <div><BlankSentence sentence={d.cau} /></div>;
  return <div>{d.goiY || d.nghiaVi || d.tu}</div>;
}

function MatchDetail({ r }) {
  const rows = r.giaiThich?.cap || [];
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Từ</th>
            <th scope="col">Bạn ghép</th>
            <th scope="col">Nghĩa đúng</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(c => (
            <tr key={c.traiId}>
              <td lang="en"><strong>{c.tu}</strong></td>
              <td className={c.dung ? undefined : styles.bad}>{c.nghiaDaChon || <em className={styles.blankAnswer}>Để trống</em>}</td>
              <td className={c.dung ? undefined : styles.good}>{c.nghiaDung}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PracticeResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const [onlyWrong, setOnlyWrong] = useState(false);
  const [retryError, setRetryError] = useState('');

  const { data: session, isLoading, error } = useQuery({
    queryKey: ['practice-session-result', id],
    queryFn: () => apiFetch(`/api/v1/practice/sessions/${id}`),
    enabled: !!id
  });

  const sheetRef = useRef(null);
  const celebrated = useRef(false);
  const result = session?.daNop ? session.ketQua : null;

  useEffect(() => {
    if (!result || celebrated.current || !sheetRef.current) return;
    celebrated.current = true;
    sheetRef.current.querySelectorAll('[data-count]').forEach(el => fx.countUp(el, el.dataset.count));
    const ratio = result.tongSoCau ? result.soCauDung / result.tongSoCau : 0;
    if (ratio >= 0.8) fx.celebrate(sheetRef.current, { stamp: 'Xuất sắc' });
    else if (ratio >= 0.5) { fx.play('complete'); fx.stamp(sheetRef.current, 'Hoàn thành'); }
    else fx.stamp(sheetRef.current, 'Đã nộp', { tone: 'primary' });
    const score = `${result.soCauDung}/${result.tongSoCau}`;
    if (ratio >= 0.8) mucCelebrate(`Đúng ${score} câu, xuất sắc! 🎉`);
    else if (ratio >= 0.5) mucSay(`Đúng ${score} câu. Luyện lại câu sai để nhớ chắc hơn nhé?`, 'wave', 12000, { topic: 'after-practice', priority: 'high', actions: [{ label: 'Luyện câu sai', href: '/luyen-tap?nguon=SO_TAY' }, { label: 'Để sau', dismiss: true }] });
    else mucSay('Câu sai đã vào sổ tay rồi. Mình luyện lại từng từ nhé, {ten} ở đây.', 'error', 12000, { topic: 'after-practice', priority: 'high', actions: [{ label: 'Luyện sổ tay', href: '/luyen-tap?nguon=SO_TAY' }, { label: 'Để sau', dismiss: true }] });
    mucActivity('practice');
  }, [result]);

  const retryMutation = useMutation({
    mutationFn: (lanLamId) => apiFetch('/api/v1/practice/mistakes/retry', { method: 'POST', body: JSON.stringify({ lanLamId }) }),
    onSuccess: (res) => {
      router.push(`/luyen-tap-lam-bai?id=${res.id}`);
    },
    onError: (err) => setRetryError(err.message || 'Chưa tạo được bài luyện lại. Hãy thử lại.')
  });

  if (!id) return <EmptyState className="page sheet missing-session" role="alert" heading="h1" title="Thiếu mã bài làm." action={{ href: '/luyen-tap-lich-su', label: 'Mở lịch sử bài làm' }} />;
  if (isLoading) return <div className={styles.state} role="status">Đang tải kết quả…</div>;
  if (error) return <div className={`notice notice-danger ${styles.stateNotice}`} role="alert">{error.message || 'Chưa tải được kết quả.'}</div>;

  if (session && !session.daNop) {
    return (
      <div className="page page-grid">
        <section className="sheet">
          <div className={styles.head}>
            <div className={styles.kicker}><span>Kết quả</span><span>&bull;</span><span>Chưa nộp</span></div>
            <h1>Bài này chưa được nộp</h1>
            <p>Mở lại bài để làm tiếp. Đáp án chỉ hiện sau khi nộp.</p>
          </div>
          <Button variant="primary" onClick={() => router.push(`/luyen-tap-lam-bai?id=${id}`)}>Làm tiếp</Button>
        </section>
      </div>
    );
  }

  const A = session?.ketQua;
  if (!A) return <div className={styles.state}>Không có dữ liệu kết quả.</div>;

  const wrongCount = A.tongSoCau - A.soCauDung;

  const renderResultRow = (r) => {
    if (onlyWrong && r.dung) return null;
    const g = r.giaiThich || {};

    return (
      <section key={r.thuTu} className={styles.row}>
        <div className={styles.rowNo}>{r.thuTu}</div>
        <div className={styles.rowBody}>
          <div className={styles.tags}>
            <span className={styles.kind}>{label(PRACTICE_TYPE, r.loaiCau)}</span>
            {r.dung
              ? <span className={styles.tagGood}><Icon name="check" size={12} /> Đúng</span>
              : <span className={styles.tagBad}><Icon name="x" size={12} /> Sai</span>}
            {r.nhomLoi && <span className={styles.tag}>Lỗi {label(ERROR_GROUP, r.nhomLoi).toLowerCase()}</span>}
          </div>

          <Prompt r={r} />

          {r.loaiCau === 'GHEP_TU' ? <MatchDetail r={r} /> : (
            <dl className={styles.answers}>
              <dt>Bạn trả lời</dt>
              <dd className={r.dung ? undefined : styles.bad}>{r.traLoi?.noiDung || <em className={styles.blankAnswer}>Để trống</em>}</dd>
              {!r.dung && (
                <>
                  <dt>Đáp án</dt>
                  <dd className={styles.good}>{r.dapAn?.noiDung}</dd>
                </>
              )}
            </dl>
          )}

          {g.tu && (
            <div className={styles.explain}>
              <p className={styles.explainWord} lang="en">{g.tu} {g.phienAm && <span>{g.phienAm}</span>}</p>
              <p>{g.nghiaVi}</p>
              {g.viDuEn && <p className={styles.example} lang="en">{g.viDuEn}</p>}
              {g.soSanh?.length > 0 && (
                <ul className={styles.compare}>
                  {g.soSanh.map(x => (
                    <li key={x.tu}><strong lang="en">{x.tu}</strong>: {x.nghiaVi}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {!r.dung && r.loaiCau !== 'GHEP_TU' && !r.traLoi?.noiDung && !r.traLoi?.luaChonId && <BlankAnswerNote theId={g.theId} />}
          {!r.dung && <AiMistakeExplain sessionId={id} questionId={r.cauHoiId} existing={r.giaiThichAi} />}
        </div>
      </section>
    );
  };

  return (
    <div className="page page-grid with-side">
      <section ref={sheetRef} className="sheet">
        <div className={styles.head}>
          <div className={styles.kicker}><span>Kết quả</span><span>&bull;</span><span>{label(PRACTICE_TYPE, A.loaiBai)}{A.laLuyenLai ? ', luyện lại' : ''}</span></div>
          <h1>Đúng {A.soCauDung}/{A.tongSoCau} câu</h1>
          <p>{A.boTheTen} · Nộp lúc {new Date(A.nopAt).toLocaleString('vi-VN')}</p>
        </div>

        <dl className="result-metrics">
          <div className={styles.metric}><dt>Điểm</dt><dd><span data-count={A.diem}>{A.diem}</span><span className={styles.unit}>/100</span></dd></div>
          <div className={styles.metric}><dt>Thời gian</dt><dd>{Math.floor(A.thoiGian / 60000)}p {Math.floor((A.thoiGian % 60000) / 1000)}s</dd></div>
          <div className={styles.metric}><dt>Câu đúng</dt><dd className={styles.good}><span data-count={A.soCauDung}>{A.soCauDung}</span></dd></div>
          <div className={styles.metric}><dt>Câu sai</dt><dd className={styles.bad}><span data-count={wrongCount}>{wrongCount}</span></dd></div>
        </dl>

        <label className={styles.filter}>
          <input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} />
          Chỉ xem câu sai
        </label>

        <div className={styles.rows}>
          {A.ketQua.map(renderResultRow)}
        </div>

        {retryError && <p className={`notice notice-danger ${styles.error}`} role="alert">{retryError}</p>}

        {wrongCount > 0 && (
          <div className="cta-dock">
            <Button variant="accent" size="lg" onClick={() => { setRetryError(''); retryMutation.mutate(A.lanLamId); }} loading={retryMutation.isPending}>
              {retryMutation.isPending ? 'Đang tạo bài…' : `Luyện lại ${wrongCount} câu sai`}
            </Button>
          </div>
        )}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => router.push('/luyen-tap')}>Làm bài khác</Button>
          <Button variant="ghost" onClick={() => router.push('/luyen-tap-lich-su')}>Lịch sử</Button>
        </div>
      </section>

      <aside className={styles.side}>
        <section className={styles.panel}>
          <h2>Theo kỹ năng trong bài này</h2>
          {A.theoKyNang?.map(k => (
            <div key={k.kyNang} className={styles.skill}>
              <div className={styles.skillHead}><span>{label(SKILL, k.kyNang)}</span><span>{k.dung}/{k.tong}</span></div>
              <div className={styles.bar} aria-hidden="true"><span style={{ '--v': k.tong ? k.dung / k.tong : 0 }} /></div>
            </div>
          ))}
        </section>

        <section className={styles.panel}>
          <h2>Câu sai đi đâu?</h2>
          <p>Mỗi câu sai được lưu với nhóm lỗi (nghĩa, chính tả, nghe, cặp dễ nhầm) và hiện trong <Link href="/so-tay">Sổ tay</Link>. Bài luyện không tự đổi lịch ôn thẻ.</p>
        </section>
      </aside>
    </div>
  );
}

export default function PracticeResultPage() {
  return (
    <Suspense fallback={<div className={styles.state} role="status">Đang tải…</div>}>
      <PracticeResultContent />
    </Suspense>
  );
}
