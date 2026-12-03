'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { AI_STATUS, AI_TYPE, aiPending, dateTime } from '@/lib/remote-contract.mjs';
import { FEATURES } from '@/lib/plan-access.mjs';
import { RemoteState, EmptyData } from '@/components/remote/Remote';
import { AiResult } from '@/components/remote/AiResult';
import { AiShell } from '@/components/ai/AiShell';
import { Pagination, Modal } from '@/components/ui';
import styles from './page.module.css';

const OPEN = { TAO_THE: id => `/ai-xuong-the?requestId=${encodeURIComponent(id)}`, NGU_CANH: id => `/ai-giai-thich?requestId=${encodeURIComponent(id)}` };

export default function AiHistoryPage() {
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [id, setId] = useState(null);
  const history = useQuery({ queryKey: ['ai-history', type, page], queryFn: () => apiFetch(`/api/v1/ai/history?page=${page - 1}&size=20${type ? `&loai=${type}` : ''}`), refetchInterval: 120000 });
  const quota = useQuery({ queryKey: ['service-quota'], queryFn: () => apiFetch('/api/v1/me/service-quota'), refetchInterval: 120000 });
  const detail = useQuery({ queryKey: ['ai-request', id], enabled: !!id, queryFn: () => apiFetch(`/api/v1/ai/requests/${encodeURIComponent(id)}`), refetchInterval: q => aiPending(q.state.data?.trangThai) ? 5000 : false });

  return (
    <AiShell title="Lịch sử AI và hạn mức" description="Mọi yêu cầu AI của bạn và số lượt còn lại hôm nay." wide>
      <RemoteState queries={[quota]}>
        <div className={styles.metrics}>
          {quota.data?.hanMuc.map(h => (
            <div className={styles.metric} key={h.loai}>
              <strong>{h.gioiHan ? `${h.conLai}/${h.gioiHan}` : '—'}</strong>
              <span>{FEATURES[h.loai]?.label || h.loai} · {h.gioiHan ? `đã dùng ${h.soDung}${h.soGiu ? `, đang giữ ${h.soGiu}` : ''}` : 'không có trong gói của bạn'}</span>
            </div>
          ))}
        </div>
        <p className="small muted">Đặt lại lúc {dateTime(quota.data?.datLaiAt)}</p>
      </RemoteState>

      <div className={styles.historySection}>
        <div className={styles.sectionHeader}>
          <label className="field">
            <span className="field-label">Loại yêu cầu</span>
            <select className="select" value={type} onChange={e => { setType(e.target.value); setPage(1); }}>
              <option value="">Tất cả</option>
              {Object.entries(AI_TYPE).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
        </div>
        <RemoteState queries={[history]}>
          {!history.data?.items.length ? <EmptyData>Chưa có yêu cầu AI.</EmptyData> : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr><th>Yêu cầu</th><th>Trạng thái</th><th>Thời gian</th><th>Thao tác</th></tr></thead>
                <tbody>
                  {history.data.items.map(r => (
                    <tr key={r.id}>
                      <td data-label="Yêu cầu"><span><strong>{AI_TYPE[r.loai] || r.loai}</strong>{r.moPhong && <span className="small muted">Mô phỏng</span>}</span></td>
                      <td data-label="Trạng thái">{AI_STATUS[r.trangThai]}{r.maLoi && ` · ${r.maLoi}`}</td>
                      <td data-label="Thời gian">{dateTime(r.createdAt)}</td>
                      <td data-label="">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setId(r.id)}>Chi tiết</button>
                        {OPEN[r.loai] && <Link className="btn btn-quiet btn-sm" href={OPEN[r.loai](r.id)}>{r.loai === 'TAO_THE' ? 'Mở bản nháp' : 'Mở kết quả'}</Link>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={page} totalPages={history.data?.totalPages || 0} onPageChange={setPage} />
        </RemoteState>
      </div>

      <Modal isOpen={!!id} onClose={() => setId(null)} title="Chi tiết yêu cầu AI">
        <RemoteState queries={[detail]}><AiResult data={detail.data} /></RemoteState>
      </Modal>
    </AiShell>
  );
}
