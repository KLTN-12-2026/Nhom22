'use client';
import { Suspense } from 'react';
import { InboxTargetNotice, useInboxDetail, useInboxTarget } from '@/components/admin/InboxTarget';
import { useRealtimeEvent } from '@/hooks/useEventStream';
import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Icon, Modal, useToast } from '@/components/ui';
import { AdminTable } from '@/components/admin/AdminTable';
import { AdminPageHead, Pill, Who } from '@/components/admin/AdminPageHead';
import { apiFetch } from '@/lib/api-client';
import { relativeTime } from '@/lib/admin-dashboard.mjs';
import { REASON_MAX, reasonError } from '@/lib/admin-ops.mjs';

const PAGE_SIZE = 20;
const TABS = [['CHO_DUYET', 'Chờ duyệt'], ['DA_DUYET', 'Đã duyệt'], ['TU_CHOI', 'Từ chối'], ['', 'Tất cả']];
const STATUS = { CHO_DUYET: ['Chờ duyệt', 'warn'], DA_DUYET: ['Đã duyệt', 'ok'], TU_CHOI: ['Từ chối', 'bad'] };
const METHOD = { EMAIL: 'Email trường', ANH_THE: 'Ảnh thẻ' };
const fullTime = iso => (iso ? new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—');

function StatusPill({ status }) {
  const [label, tone] = STATUS[status] || [status, 'mute'];
  return <Pill tone={tone}>{label}</Pill>;
}

function Decision({ item, onClose }) {
  const client = useQueryClient();
  const { toast } = useToast();
  const [lyDo, setLyDo] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const pending = item.trangThai === 'CHO_DUYET';
  const msg = reasonError(lyDo);
  const mutation = useMutation({
    mutationFn: duyet => apiFetch(`/api/v1/admin/student-verifications/${encodeURIComponent(item.id)}/decision`, {
      method: 'POST', body: JSON.stringify({ duyet, lyDo: lyDo.trim(), version: item.version ?? 0 }),
    }),
    onSuccess: (saved, duyet) => {
      client.invalidateQueries({ queryKey: ['admin-student-verifications'] });
      client.invalidateQueries({ queryKey: ['admin-student-pending'] });
      toast(duyet ? `Đã duyệt xác minh của ${saved.tenHienThi || saved.email}.` : `Đã từ chối xác minh của ${saved.tenHienThi || saved.email}.`, { variant: 'success' });
      onClose();
    },
    onError: err => {
      if (err.status === 409) client.invalidateQueries({ queryKey: ['admin-student-verifications'] });
      setError(err.status === 409 ? 'Yêu cầu vừa được xử lý ở nơi khác. Đã tải lại danh sách.' : err.fieldErrors?.[0]?.message || err.message);
    },
  });
  const decide = duyet => {
    setTouched(true);
    setError('');
    if (msg) return;
    mutation.mutate(duyet);
  };
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <dl className="adm-kv">
        <dt>Người học</dt><dd>{item.tenHienThi || '—'}<br /><span className="adm-muted">{item.email}</span></dd>
        <dt>Phương thức</dt><dd>{METHOD[item.phuongThuc] || item.phuongThuc}</dd>
        <dt>Trường</dt><dd>{item.tenTruong || '—'}</dd>
        <dt>Gửi lúc</dt><dd>{fullTime(item.createdAt)}</dd>
        <dt>Trạng thái</dt><dd><StatusPill status={item.trangThai} /></dd>
        {item.duyetAt && <><dt>Xử lý lúc</dt><dd>{fullTime(item.duyetAt)}</dd></>}
        {item.hetHanAt && <><dt>Hiệu lực đến</dt><dd>{fullTime(item.hetHanAt)}</dd></>}
        {item.daNhanUuDaiAt && <><dt>Đã nhận ưu đãi</dt><dd>{fullTime(item.daNhanUuDaiAt)}</dd></>}
        {item.lyDoTuChoi && <><dt>Lý do từ chối</dt><dd>{item.lyDoTuChoi}</dd></>}
      </dl>
      {item.phuongThuc === 'ANH_THE' && (item.anhTheUrl
        ? <a href={item.anhTheUrl} target="_blank" rel="noreferrer" style={{ display: 'block' }}><img src={item.anhTheUrl} alt={`Ảnh thẻ của ${item.tenHienThi || item.email}`} style={{ width: '100%', maxHeight: 360, objectFit: 'contain', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--sunk)' }} /></a>
        : <p className="adm-notice adm-notice-warn"><Icon name="alert" />Không mở được ảnh thẻ. Ảnh có thể đã bị xóa.</p>)}
      {pending ? (
        <>
          <div>
            <label className="adm-label" htmlFor="student-reason">Lý do quyết định</label>
            <textarea id="student-reason" className="adm-textarea" rows={3} value={lyDo} onChange={event => setLyDo(event.target.value)} aria-invalid={touched && !!msg} aria-describedby="student-reason-hint" placeholder="Ví dụ: Ảnh thẻ rõ, còn hạn, tên khớp tài khoản." />
            <p id="student-reason-hint" className={touched && msg ? 'adm-error' : 'adm-hint'}>{touched && msg ? msg : `${lyDo.trim().length}/${REASON_MAX} ký tự · khi từ chối, người học sẽ thấy lý do này.`}</p>
          </div>
          {error && <p className="adm-notice adm-notice-bad" role="alert"><Icon name="alert" />{error}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="adm-btn" onClick={onClose} disabled={mutation.isPending}>Đóng</button>
            <button type="button" className="adm-btn adm-btn-danger" onClick={() => decide(false)} disabled={mutation.isPending}><Icon name="x" />Từ chối</button>
            <button type="button" className="adm-btn adm-btn-primary" onClick={() => decide(true)} disabled={mutation.isPending}><Icon name="check" />{mutation.isPending ? 'Đang lưu…' : 'Duyệt'}</button>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="adm-btn" onClick={onClose}>Đóng</button></div>
      )}
    </div>
  );
}

export default function StudentVerificationPage() {
  return <Suspense><StudentVerification /></Suspense>;
}

function StudentVerification() {
  const [trangThai, setTrangThai] = useState('CHO_DUYET');
  const [page, setPage] = useState(0);
  const target = useInboxTarget();
  const detail = useInboxDetail(target.id, ['admin-student-verifications'], '/api/v1/admin/student-verifications');
  const [manual, setSelected] = useState(null);
  const [updated, setUpdated] = useState(false);
  const selected = manual || (detail.data?.trangThai === 'CHO_DUYET' ? detail.data : null);
  const close = () => { setSelected(null); target.dismiss(); };
  useRealtimeEvent('MUC_DA_XU_LY', id => {
    if (!selected || selected.trangThai !== 'CHO_DUYET' || id !== 'HSSV:' + selected.id) return;
    close();
    setUpdated(true);
  });
  const query = useQuery({
    queryKey: ['admin-student-verifications', trangThai, page],
    queryFn: () => apiFetch(`/api/v1/admin/student-verifications?page=${page}&size=${PAGE_SIZE}${trangThai ? `&trangThai=${trangThai}` : ''}`),
    placeholderData: previous => previous,
  });
  const pending = useQuery({
    queryKey: ['admin-student-pending'],
    queryFn: () => apiFetch('/api/v1/admin/student-verifications?trangThai=CHO_DUYET&page=0&size=1'),
  });
  const rows = query.data?.items || [];
  return (
    <div className="adm-page">
      <AdminPageHead
        title="Xác minh học sinh, sinh viên"
        description="Duyệt hoặc từ chối yêu cầu xác minh để người học nhận ưu đãi HSSV. Mỗi quyết định cần lý do và được ghi nhật ký."
        actions={<><Link className="adm-btn adm-btn-sm" href="/quan-tri/uu-dai"><Icon name="tag" />Cấu hình ưu đãi</Link><button type="button" className="adm-btn adm-btn-sm" onClick={() => query.refetch()} disabled={query.isFetching}><Icon name="refresh" />{query.isFetching ? 'Đang tải…' : 'Làm mới'}</button></>}
      />
      <div className="adm-card">
        <AdminTable
          caption="Yêu cầu xác minh học sinh, sinh viên"
          rows={rows}
          loading={query.isLoading}
          error={query.isError ? query.error : null}
          onRetry={query.refetch}
          onRowClick={setSelected}
          rowLabel={item => `Yêu cầu của ${item.tenHienThi || item.email}`}
          toolbar={
            <div className="adm-seg" role="tablist" aria-label="Trạng thái xác minh">
              {TABS.map(([value, label]) => (
                <button key={value || 'all'} type="button" role="tab" aria-selected={trangThai === value} onClick={() => { setTrangThai(value); setPage(0); }}>
                  {label}{value === 'CHO_DUYET' && pending.data?.totalElements ? ` (${pending.data.totalElements})` : ''}
                </button>
              ))}
            </div>
          }
          columns={[
            { key: 'user', header: 'Người học', sortValue: r => r.tenHienThi || r.email, render: r => <Who name={r.tenHienThi || r.email} sub={r.email} /> },
            { key: 'method', header: 'Phương thức', sortValue: r => r.phuongThuc, render: r => <Pill tone="acc">{METHOD[r.phuongThuc] || r.phuongThuc}</Pill> },
            { key: 'school', header: 'Trường', sortValue: r => r.tenTruong, render: r => r.tenTruong || '—' },
            { key: 'time', header: 'Gửi lúc', nowrap: true, sortValue: r => Date.parse(r.createdAt), render: r => <span title={fullTime(r.createdAt)}>{relativeTime(r.createdAt)}</span> },
            { key: 'status', header: 'Trạng thái', sortValue: r => r.trangThai, render: r => <StatusPill status={r.trangThai} /> },
            { key: 'actions', header: 'Thao tác', srHeader: true, render: r => <div className="adm-row-actions"><button type="button" className={`adm-btn adm-btn-sm ${r.trangThai === 'CHO_DUYET' ? 'adm-btn-primary' : ''}`} onClick={event => { event.stopPropagation(); setSelected(r); }}>{r.trangThai === 'CHO_DUYET' ? 'Xét duyệt' : 'Xem'}</button></div> },
          ]}
          emptyTitle={trangThai === 'CHO_DUYET' ? 'Không có yêu cầu chờ duyệt' : 'Chưa có yêu cầu'}
          emptyText={trangThai === 'CHO_DUYET' ? 'Yêu cầu mới từ người học sẽ hiện ở đây.' : 'Thử chọn trạng thái khác.'}
          pagination={query.data ? { page, size: PAGE_SIZE, totalElements: query.data.totalElements, totalPages: query.data.totalPages, onPageChange: setPage } : null}
        />
      </div>
      {updated && <p className="notice notice-warning" role="status">Hồ sơ vừa được quản trị viên khác xử lý.</p>}
      <InboxTargetNotice id={target.id} pending={detail.isPending} unavailable={detail.data && detail.data.trangThai !== 'CHO_DUYET'} error={detail.error} onRetry={detail.refetch} />
      <Modal isOpen={!!selected} onClose={close} title={selected?.trangThai === 'CHO_DUYET' ? 'Xét duyệt xác minh' : 'Chi tiết xác minh'}>
        {selected && <Decision key={selected.id} item={selected} onClose={close} />}
      </Modal>
    </div>
  );
}
