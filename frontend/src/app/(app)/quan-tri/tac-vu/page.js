'use client';
import { InboxTargetNotice, useInboxDetail, useInboxTarget } from '@/components/admin/InboxTarget';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { retryJob } from '@/lib/admin-ops.mjs';
import { Icon } from '@/components/ui';
import { AdminTable } from '@/components/admin/AdminTable';
import { AdminPageHead, Pill } from '@/components/admin/AdminPageHead';
import { apiFetch } from '@/lib/api-client';
import { relativeTime } from '@/lib/admin-dashboard.mjs';
import { fetchAllPages, setParams } from '@/lib/admin-table.mjs';
import { JOB_STATES, jobStateLabel, jobStateTone, jobTypeLabel, jobUrl, refLabel } from '@/lib/admin-jobs.mjs';

const PAGE_SIZE = 20;
const fullTime = iso => (iso ? new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'medium' }) : '—');

function RetryForm({ job }) {
  const client = useQueryClient();
  const [lyDo, setLyDo] = useState('');
  const mutation = useMutation({
    mutationFn: () => retryJob(apiFetch, job.id, lyDo),
    onSettled: () => {
      client.invalidateQueries({ queryKey: ['admin-jobs'] });
      client.invalidateQueries({ queryKey: ['admin-jobs-summary'] });
    },
  });
  return (
    <form onSubmit={event => { event.preventDefault(); mutation.mutate(); }} noValidate>
      <label className="adm-label" htmlFor={`retry-${job.id}`}>Lý do chạy lại</label>
      <textarea id={`retry-${job.id}`} className="adm-textarea" rows={2} maxLength={500} style={{ width: '100%' }} value={lyDo} onChange={event => setLyDo(event.target.value)} />
      {mutation.error && <p className="adm-error" role="alert">{mutation.error.message}</p>}
      <button type="submit" className="adm-btn adm-btn-primary" disabled={mutation.isPending} aria-busy={mutation.isPending}>Đưa lại vào hàng đợi</button>
    </form>
  );
}

function JobDetail({ job }) {
  const refs = Object.entries(job.thamChieu || {});
  return (
    <div style={{ display: 'grid', gap: 10, paddingTop: 10 }}>
      {job.quaHanKhoa && <p className="adm-notice adm-notice-warn" role="status"><Icon name="alert" />Worker giữ khóa quá hạn. Worker sẽ tự trả tác vụ về hàng đợi, không cần thao tác tay.</p>}
      {job.trangThai === 'KHONG_XAC_DINH' && <p className="adm-notice adm-notice-warn" role="status"><Icon name="alert" />Dịch vụ ngoài có thể đã xử lý. Không gửi lại tự động để tránh trừ lượt hai lần; đối soát theo mã yêu cầu.</p>}
      <dl className="adm-kv">
        <dt>Mã tác vụ</dt><dd>#{job.id}</dd>
        <dt>Loại</dt><dd>{jobTypeLabel(job.loai)} <span className="adm-muted">({job.loai})</span></dd>
        <dt>Lần thử</dt><dd>{job.retryCount} / {job.maxRetry}</dd>
        <dt>Mã lỗi</dt><dd>{job.maLoi || <span className="adm-muted">—</span>}</dd>
        <dt>Chạy tiếp lúc</dt><dd>{job.trangThai === 'CHO' ? fullTime(job.nextRunAt) : <span className="adm-muted">—</span>}</dd>
        <dt>Worker giữ</dt><dd>{job.khoaBoi ? `${job.khoaBoi} · đến ${fullTime(job.khoaDenAt)}` : <span className="adm-muted">—</span>}</dd>
        <dt>Tham chiếu</dt><dd>{refs.length ? refs.map(([key, value]) => `${refLabel(key)} #${value}`).join(' · ') : <span className="adm-muted">—</span>}</dd>
        <dt>Tạo lúc</dt><dd>{fullTime(job.createdAt)}</dd>
        <dt>Cập nhật</dt><dd>{fullTime(job.updatedAt)}</dd>
      </dl>
      {job.chayLaiDuoc && <RetryForm job={job} />}
    </div>
  );
}

function Summary({ data }) {
  if (!data) return null;
  const count = state => data.theoTrangThai.find(x => x.trangThai === state)?.soLuong || 0;
  const cells = [
    ['Đang chờ', count('CHO')],
    ['Đang chạy', count('DANG_CHAY'), data.quaHanKhoa ? `${data.quaHanKhoa} giữ khóa quá hạn` : null],
    ['Lỗi', count('LOI')],
    ['Chưa xác định', count('KHONG_XAC_DINH')],
    ['Hoàn tất', count('XONG')],
  ];
  return (
    <div className="adm-ud-stats" role="list" aria-label="Tổng hợp tác vụ nền">
      {cells.map(([label, value, note]) => (
        <div key={label} className="adm-ud-stat" role="listitem">
          <span>{label}</span>
          <b>{value.toLocaleString('vi-VN')}</b>
          {note && <small>{note}</small>}
        </div>
      ))}
    </div>
  );
}

function JobsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const target = useInboxTarget();
  const detail = useInboxDetail(target.id, ['admin-jobs'], '/api/v1/admin/jobs');
  const filters = { trangThai: params.get('trangThai') || '', loai: params.get('loai') || '' };
  const page = Math.max(0, Number.parseInt(params.get('page') || '0', 10) || 0);
  const go = changes => router.replace(`${pathname}${setParams(params, { page: null, ...changes })}`, { scroll: false });

  const summary = useQuery({ queryKey: ['admin-jobs-summary'], queryFn: () => apiFetch('/api/v1/admin/jobs/summary'), refetchInterval: 30_000 });
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-jobs', filters, page],
    queryFn: () => apiFetch(jobUrl({ ...filters, page, size: PAGE_SIZE })),
    placeholderData: previous => previous,
    refetchInterval: 30_000,
  });
  const types = summary.data?.theoLoai || [];

  const columns = [
    { key: 'id', header: 'Tác vụ', nowrap: true, excel: j => j.id, render: j => <span className="adm-nowrap">#{j.id}</span> },
    { key: 'loai', header: 'Loại', sortValue: j => jobTypeLabel(j.loai), excel: j => jobTypeLabel(j.loai), render: j => jobTypeLabel(j.loai) },
    { key: 'state', header: 'Trạng thái', sortValue: j => j.trangThai, excel: j => jobStateLabel(j.trangThai), render: j => (
      <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
        <Pill tone={jobStateTone(j.trangThai)}>{jobStateLabel(j.trangThai)}</Pill>
        {j.quaHanKhoa && <Pill tone="warn" title="Khóa của worker đã hết hạn">Quá hạn khóa</Pill>}
      </span>
    ) },
    { key: 'retry', header: 'Lần thử', align: 'right', sortValue: j => j.retryCount, excel: j => `${j.retryCount}/${j.maxRetry}`, render: j => `${j.retryCount}/${j.maxRetry}` },
    { key: 'error', header: 'Mã lỗi', excel: j => j.maLoi || '', render: j => (j.maLoi ? <code>{j.maLoi}</code> : <span className="adm-muted">—</span>) },
    { key: 'next', header: 'Lần tiếp theo', nowrap: true, excel: j => (j.trangThai === 'CHO' ? fullTime(j.nextRunAt) : ''), render: j => (j.trangThai === 'CHO' ? <span title={fullTime(j.nextRunAt)}>{relativeTime(j.nextRunAt)}</span> : <span className="adm-muted">—</span>) },
    { key: 'updated', header: 'Cập nhật', nowrap: true, sortValue: j => Date.parse(j.updatedAt), excel: j => fullTime(j.updatedAt), render: j => <span title={fullTime(j.updatedAt)}>{relativeTime(j.updatedAt)}</span> },
  ];

  const toolbar = (
    <>
      <div className="adm-seg" role="radiogroup" aria-label="Lọc theo trạng thái">
        {[['', 'Tất cả'], ...JOB_STATES.map(s => [s, jobStateLabel(s)])].map(([value, label]) => (
          <button key={value || 'all'} type="button" role="radio" aria-checked={filters.trangThai === value} onClick={() => go({ trangThai: value || null })}>{label}</button>
        ))}
      </div>
      <label className="sr-only" htmlFor="job-type">Loại tác vụ</label>
      <select id="job-type" className="adm-select" value={filters.loai} onChange={event => go({ loai: event.target.value || null })}>
        <option value="">Mọi loại</option>
        {types.map(t => <option key={t.loai} value={t.loai}>{jobTypeLabel(t.loai)} ({t.tong})</option>)}
      </select>
      {(filters.trangThai || filters.loai) && <button type="button" className="adm-btn" onClick={() => router.replace(pathname, { scroll: false })}>Xóa lọc</button>}
    </>
  );

  return (
    <div className="adm-page">
      <AdminPageHead
        title="Tác vụ nền"
        meta={data ? data.totalElements.toLocaleString('vi-VN') : null}
        description="Hàng đợi việc chạy ngầm: AI, xóa tài khoản. Chỉ tác vụ xóa tài khoản bị lỗi được đưa lại vào hàng đợi, vì chạy lại không tốn thêm lượt dịch vụ ngoài."
        actions={<>
          <Link className="adm-btn" href="/quan-tri/nhat-ky"><Icon name="file" />Nhật ký thao tác</Link>
          <button type="button" className="adm-btn" onClick={() => { refetch(); summary.refetch(); }} disabled={isFetching}><Icon name="refresh" />{isFetching ? 'Đang tải…' : 'Làm mới'}</button>
        </>}
      />
      {summary.error && <p className="adm-notice adm-notice-bad" role="alert"><Icon name="alert" />Không tải được bảng tổng hợp.</p>}
      <Summary data={summary.data} />
      <InboxTargetNotice id={target.id} pending={detail.isPending} error={detail.error} onRetry={detail.refetch} />
      {detail.data && <section className="adm-card adm-card-body" aria-label="Tác vụ từ hộp thư">
        <h2>Tác vụ #{detail.data.id}</h2>
        <JobDetail job={detail.data} />
        <button className="adm-btn" type="button" onClick={target.dismiss}>Đóng chi tiết</button>
      </section>}
      <section className="adm-card">
        <AdminTable
          caption="Danh sách tác vụ nền, mới nhất trước"
          columns={columns}
          rows={data?.items || []}
          loading={isLoading}
          error={error}
          onRetry={refetch}
          toolbar={toolbar}
          expand={job => <JobDetail job={job} />}
          emptyTitle="Không có tác vụ phù hợp"
          emptyText="Đổi bộ lọc trạng thái hoặc loại."
          pagination={data ? { page, size: PAGE_SIZE, totalElements: data.totalElements, totalPages: data.totalPages, onPageChange: value => router.replace(`${pathname}${setParams(params, { page: value || null })}`, { scroll: false }) } : null}
          exportExcel={{ filename: 'tac-vu-nen.xlsx', columns, fetchAll: () => fetchAllPages((p, size) => apiFetch(jobUrl({ ...filters, page: p, size }))) }}
        />
      </section>
    </div>
  );
}

export default function AdminJobsPage() {
  return (
    <Suspense fallback={<div className="adm-empty" role="status">Đang tải…</div>}>
      <JobsContent />
    </Suspense>
  );
}
