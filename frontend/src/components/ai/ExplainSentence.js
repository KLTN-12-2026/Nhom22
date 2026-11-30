'use client';
import { useState } from 'react';
import { useAiRequest } from '@/hooks/useAiRequest';
import { AI_STATUS } from '@/lib/remote-contract.mjs';
import { Icon } from '@/components/ui';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { ReportDialog } from '@/components/content/ReportDialog';
import styles from './ExplainSentence.module.css';

export const EXPLAIN_PATH = '/api/v1/ai/context-explanations';

export function explanationResult(data) {
  return data?.trangThai === 'HOAN_TAT' ? data.ketQua : null;
}

export function explanationCard(result) {
  const clean = value => (typeof value === 'string' ? value.trim() : '');
  return {
    tu: clean(result.tu),
    tuLoai: clean(result.tuLoai),
    phienAm: clean(result.phienAm),
    nghiaVi: clean(result.nghiaVi).slice(0, 500),
    viDuEn: clean(result.viDuEn).slice(0, 300),
    dichVi: clean(result.dichVi).slice(0, 300),
    nguon: 'Giải thích AI theo ngữ cảnh'
  };
}

export function ExplainSentence({ tu, cau }) {
  const request = useAiRequest();
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const r = explanationResult(request.data);
  const ask = () => {
    setOpen(true);
    if (!request.id || request.error) request.start(EXPLAIN_PATH, { tu, nguCanh: cau ? cau.slice(0, 2000) : null });
  };

  return (
    <section className={styles.panel} aria-label="Giải thích câu ví dụ">
      {!open ? (
        <GuardedAction feature="AI_GIAI_THICH" className="btn btn-secondary btn-sm" onClick={ask}>
          <Icon name="sparkles" />Giải thích câu này
        </GuardedAction>
      ) : (
        <div className={styles.body} aria-live="polite">
          <div className={styles.head}>
            <span className={styles.kicker}>Giải thích theo ngữ cảnh</span>
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => setOpen(false)}>Thu gọn</button>
          </div>
          {request.error ? (
            <div role="alert">
              <p className="notice notice-danger">{request.error}</p>
              <p className="small muted">Bạn vẫn chấm thẻ bình thường; lỗi AI không ảnh hưởng phiên học.</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => request.start(EXPLAIN_PATH, { tu, nguCanh: cau ? cau.slice(0, 2000) : null })}>Thử lại</button>
            </div>
          ) : !r ? (
            <p role="status" className="muted">{request.data ? AI_STATUS[request.data.trangThai] : 'Đang gửi yêu cầu…'}</p>
          ) : (
            <>
              <p><strong>{r.nghiaVi}</strong>{r.tuLoai && <span className="small muted"> · {r.tuLoai}</span>}{request.data.moPhong && <span className="small muted"> · mô phỏng</span>}</p>
              {r.giaiThich && <p>{r.giaiThich}</p>}
              {r.doanLienQuan && <blockquote className={styles.quote} lang="en">{r.doanLienQuan}</blockquote>}
              {cau && r.dichVi && r.viDuEn?.trim() === cau.trim() && <p className="small muted">{r.dichVi}</p>}
              {r.meoNho && <p className="notice notice-info">{r.meoNho}</p>}
              <div className={styles.foot}>
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => setReporting(true)}><Icon name="flag" />Báo cáo đầu ra</button>
              </div>
            </>
          )}
        </div>
      )}
      {reporting && request.id && <ReportDialog loaiDoiTuong="YEU_CAU_AI" doiTuongId={String(request.id)} name={`Giải thích “${tu}”`} onClose={() => setReporting(false)} />}
    </section>
  );
}
