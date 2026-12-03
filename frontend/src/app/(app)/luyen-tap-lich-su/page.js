'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Button, ErrorState, Icon, Pagination } from '@/components/ui';
import styles from './page.module.css';

const TYPES = {
  CHON_NGHIA: 'Chọn nghĩa',
  CHON_TU: 'Chọn từ',
  GHEP_TU: 'Ghép từ',
  DIEN_CHO_TRONG: 'Điền chỗ trống',
  NHAP_TU_THEO_NGHIA: 'Nhập từ theo nghĩa',
  NGHE_VIET: 'Nghe viết',
  PHAN_BIET_CAP: 'Phân biệt cặp dễ nhầm',
  TONG_HOP: 'Tổng hợp'
};

function PracticeHistoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultPage = parseInt(searchParams.get('page') || '0', 10);
  const defaultLoaiBai = searchParams.get('loaiBai') || '';

  const [page, setPage] = useState(defaultPage);
  const [loaiBai, setLoaiBai] = useState(defaultLoaiBai);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['practice-history', page, loaiBai],
    queryFn: () => apiFetch(`/api/v1/practice/history?page=${page}&size=10${loaiBai ? `&loaiBai=${loaiBai}` : ''}`)
  });

  const handleTypeChange = (e) => {
    const val = e.target.value;
    setLoaiBai(val);
    setPage(0);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', '0');
    if (val) newParams.set('loaiBai', val);
    else newParams.delete('loaiBai');
    router.push(`/luyen-tap-lich-su?${newParams.toString()}`, { scroll: false });
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage.toString());
    router.push(`/luyen-tap-lich-su?${newParams.toString()}`, { scroll: false });
  };

  return (
    <div className={`page ${styles.page}`}>
      <section className="sheet">
        <div className={styles.head}>
          <div className={styles.headTop}>
            <Button variant="ghost" className={styles.back} onClick={() => router.push('/luyen-tap')}>
              <Icon name="arrow-left" /> Chọn dạng bài
            </Button>
            <div className={styles.count}>{data?.totalElements !== undefined ? `${data.totalElements} bài` : '—'}</div>
          </div>
          <h1>Lịch sử bài luyện</h1>
          <p>Mở một bài để xem lại đáp án, giải thích và luyện lại câu sai.</p>
        </div>

        <div className={`field ${styles.filter}`}>
          <label className="field-label" htmlFor="history-type">Dạng bài</label>
          <select id="history-type" className="select" value={loaiBai} onChange={handleTypeChange}>
            <option value="">Tất cả dạng bài</option>
            {Object.keys(TYPES).map(k => (
              <option key={k} value={k}>{TYPES[k]}</option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className={styles.state} role="status">Đang tải…</div>
        ) : isError ? (
          <ErrorState title="Chưa tải được lịch sử bài làm" description={error?.message} onRetry={() => refetch()} />
        ) : data?.items?.length > 0 ? (
          <>
            <ol className={styles.list}>
              {data.items.map((item, index) => (
                <li key={item.baiLuyenId} className={styles.item}>
                  <div className={styles.index}>{data.page * data.size + index + 1}</div>
                  <div className={styles.body}>
                    <Link href={`/luyen-tap-ket-qua?id=${item.baiLuyenId}`} className={styles.type}>
                      {TYPES[item.loaiBai] || item.loaiBai}
                    </Link>
                    <div className={styles.meta}>
                      {item.laLuyenLai && <span className={styles.badge}>Luyện lại</span>}
                      <span>{item.boTheTen}</span>
                      <span>{new Date(item.nopAt).toLocaleString('vi-VN')}</span>
                      <span>{Math.floor(item.thoiGian / 60000)}p {Math.floor((item.thoiGian % 60000) / 1000)}s</span>
                      {item.soCauSai > 0
                        ? <span className={styles.bad}>{item.soCauSai} câu sai</span>
                        : <span className={styles.good}><Icon name="check" size={14} /> Đúng hết</span>}
                    </div>
                  </div>
                  <div className={styles.score}>
                    <strong>{item.soCauDung}/{item.tongSoCau}</strong>
                    <span>{item.diem} điểm</span>
                  </div>
                </li>
              ))}
            </ol>

            <Pagination page={page + 1} totalPages={data.totalPages} onPageChange={value => handlePageChange(value - 1)} />
          </>
        ) : (
          <div className={styles.empty}>
            <h2>{loaiBai ? `Chưa có bài ${(TYPES[loaiBai] || loaiBai).toLowerCase()}` : 'Bạn chưa làm bài luyện nào'}</h2>
            <p>Làm một bài ngắn 5 câu để biết mình hay sai ở đâu.</p>
            <Button variant="primary" onClick={() => router.push('/luyen-tap')}>Chọn dạng bài</Button>
          </div>
        )}
      </section>
    </div>
  );
}

export default function PracticeHistoryPage() {
  return (
    <Suspense fallback={<div className={styles.state} role="status">Đang tải…</div>}>
      <PracticeHistoryContent />
    </Suspense>
  );
}
