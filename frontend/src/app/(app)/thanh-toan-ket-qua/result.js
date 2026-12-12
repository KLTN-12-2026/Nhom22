"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { money, statuses } from '@/lib/billing-api';
import { ErrorState } from '@/components/ui';

const CHECK_INTERVAL = 2000;
const CHECK_WINDOW = 60000;
const RETURN_ERRORS = {
  SAI_CHU_KY: 'Không xác minh được thông báo từ cổng thanh toán.',
  SAI_SO_TIEN: 'Số tiền cổng thanh toán báo về không khớp với đơn.',
  KHONG_THAY_DON: 'Không tìm thấy đơn trong thông báo từ cổng thanh toán.',
  LOI_KHAC: 'Chưa kiểm tra được thông báo từ cổng thanh toán.',
};

export default function PaymentResult() {
  const params = useSearchParams();
  const order = params.get('maDon');
  const error = params.get('loi');

  return (
    <div className="page">
      <article className="sheet">
        <div className="form-head"><h1>Kết quả thanh toán</h1></div>
        {order && !error ? <OrderResult key={order} order={order} /> : (
          <>
            <p className="notice notice-danger" role="alert">{Object.hasOwn(RETURN_ERRORS, error) ? RETURN_ERRORS[error] : 'Không tìm thấy mã đơn thanh toán.'}</p>
            <ResultLinks />
          </>
        )}
      </article>
    </div>
  );
}

function OrderResult({ order }) {
  const client = useQueryClient();
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    const timeout = setTimeout(() => setChecking(false), CHECK_WINDOW);
    return () => clearTimeout(timeout);
  }, []);

  const result = useQuery({
    queryKey: ['billing', 'result', order],
    queryFn: () => apiFetch(`/api/v1/billing/transactions/${encodeURIComponent(order)}`, { timeoutMs: 10000 }),
    retry: false,
    refetchInterval: query => checking && query.state.status === 'success'
      && query.state.data?.trangThai === 'CHO_THANH_TOAN' ? CHECK_INTERVAL : false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const status = result.data?.trangThai;

  useEffect(() => {
    if (status && status !== 'CHO_THANH_TOAN') {
      client.invalidateQueries({ queryKey: ['billing', 'subscription'] });
      client.invalidateQueries({ queryKey: ['billing', 'history'] });
      client.invalidateQueries({ queryKey: ['billing', 'admin'] });
      client.invalidateQueries({ queryKey: ['me-plan'] });
    }
  }, [status, client]);

  return (
    <>
      {result.isPending && <p role="status">Đang kiểm tra kết quả…</p>}
      {result.isError && (result.error.status === 404 ? (
        <p className="notice notice-warning" role="alert">Không tìm thấy đơn này trong tài khoản của bạn. Mở lịch sử thanh toán để kiểm tra.</p>
      ) : (
        <ErrorState description={result.error.message} onRetry={() => result.refetch()} />
      ))}
      {result.isSuccess && (
        <>
          <h2>{statuses[status]?.[0] || status}</h2>
          <p>Đơn {order} · {result.data.tenGoi} · {money(result.data.soTien)}</p>
          {result.data.cong === 'MO_PHONG' && <p className="notice notice-warning">Giao dịch mô phỏng dùng tiền ảo.</p>}
          {status === 'CHO_THANH_TOAN' && (
            <>
              <p role="status">{checking ? 'Đang chờ cổng thanh toán xác nhận…' : 'Chưa nhận được xác nhận. Bạn có thể kiểm tra lại hoặc xem lịch sử thanh toán.'}</p>
              {!checking && <button type="button" className="btn btn-primary" disabled={result.isFetching} onClick={() => result.refetch()}>Kiểm tra lại</button>}
            </>
          )}
          {status === 'THANH_CONG' && <p>Gói dịch vụ đã được cập nhật cho tài khoản.</p>}
          {status === 'THAT_BAI' && <p>Giao dịch chưa hoàn tất. Bạn có thể quay về trang gói dịch vụ để thử lại.</p>}
          {status === 'HET_HAN' && <p>Đơn đã hết hạn. Nếu cổng đã báo thanh toán thành công, hãy kiểm tra giao dịch trong lịch sử trước khi thanh toán lại.</p>}
        </>
      )}
      <ResultLinks status={result.isSuccess ? status : undefined} />
    </>
  );
}

function ResultLinks({ status }) {
  return (
    <div className="row" style={{ marginTop: 'var(--sp-5)' }}>
      {status === 'THANH_CONG' && <Link className="btn btn-primary" href="/hom-nay">Học hôm nay</Link>}
      {(status === 'THAT_BAI' || status === 'HET_HAN') && <Link className="btn btn-secondary" href="/thanh-toan-goi">Về gói dịch vụ</Link>}
      <Link className="btn btn-secondary" href="/thanh-toan-lich-su">Lịch sử thanh toán</Link>
    </div>
  );
}
