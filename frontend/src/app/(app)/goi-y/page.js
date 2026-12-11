'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api-client';
import { RemoteState, EmptyData } from '@/components/remote/Remote';
import styles from './page.module.css';
export default function RecommendationsPage() {
  const [opened, setOpened] = useState(null);
  const router = useRouter();
  const practice = useMutation({
    mutationFn: theIds => apiFetch('/api/v1/practice/sessions', { method: 'POST', body: JSON.stringify({ loaiBai: 'NHAP_TU_THEO_NGHIA', soCau: 10, theIds }) }),
    onSuccess: created => router.push(`/luyen-tap-lam-bai?id=${created.id}`)
  });
  const query = useQuery({ queryKey: ['recommendations'], queryFn: () => apiFetch('/api/v1/learning/recommendations') });
  return <div className={`page ${styles.page}`}><article className="sheet"><div className="form-head"><h1>Gợi ý ôn tập</h1><p>Gợi ý dựa trên các lượt học gần đây của bạn.</p></div>{practice.error && <p className="notice notice-danger" role="alert">{practice.error.message}</p>}<RemoteState queries={[query]}>
    {!query.data?.length && (
      <div className="stack">
        <EmptyData>Chưa có gợi ý. Học thêm vài phiên hoặc làm một bài luyện để hệ thống thấy từ nào bạn vướng.</EmptyData>
        <div className="row">
          <Link className="btn btn-primary" href="/hom-nay">Học hôm nay</Link>
          <Link className="btn btn-secondary" href="/luyen-tap">Làm bài luyện</Link>
        </div>
      </div>
    )}
    <div className={styles.grid}>{query.data?.map((item, i) => <article className={styles.card} key={`${item.reasonCode}-${i}`}><h2>{item.message}</h2><p>{item.cardIds.length} thẻ liên quan</p><div className={styles.actions}>{item.reasonCode === 'SAI_BAI_LUYEN'
        ? <button type="button" className="btn btn-primary" disabled={practice.isPending} onClick={() => practice.mutate(item.cardIds)}>{practice.isPending ? 'Đang tạo bài…' : 'Luyện các từ này'}</button>
        : <><Link className="btn btn-primary" href="/so-tay">Mở sổ tay</Link><Link className="btn btn-secondary" href="/luyen-tap">Luyện tập</Link></>}<button type="button" className="btn btn-quiet" onClick={() => setOpened(opened === i ? null : i)}>Xem bằng chứng</button></div>{opened === i && <dl className={styles.evidence}>{Object.entries(item.evidence || {}).map(([key, value]) => <div key={key}><dt>{({ soLanQuen:'Số lần quên',soNgay:'Số ngày',soSai:'Số lượt sai',soLuot:'Số lượt',soLanNham:'Số lần nhầm',soQuaHan:'Số thẻ quá hạn',soDenHan:'Số thẻ đến hạn',phutMoiNgay:'Phút mỗi ngày',diem:'Điểm',lanCuoiAt:'Lần gần nhất' })[key] || key}</dt><dd>{String(value)}</dd></div>)}</dl>}</article>)}</div>
  </RemoteState></article></div>;
}
