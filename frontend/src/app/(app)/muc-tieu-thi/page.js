'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { RemoteState } from '@/components/remote/Remote';
import { useMe } from '@/hooks/useMe';
import { localDate } from '@/lib/remote-contract.mjs';
import { GuardedAction } from '@/components/billing/PlanAccess';
import styles from '@/components/personal/Personal.module.css';

const SUGGEST = { IELTS: 4000, TOEIC: 3000, KHAC: 2000 };
const fmt = v => Number(v || 0).toLocaleString('vi-VN');
const day = d => d ? new Date(`${d}T00:00:00`).toLocaleDateString('vi-VN') : '';

export default function ExamGoalPage() {
  const goal = useQuery({ queryKey: ['exam-goal'], queryFn: async () => (await apiFetch('/api/v1/me/exam-goal')) || null });
  return (
    <div className={`page ${styles.page}`}>
      <article className="sheet" aria-labelledby="page-title">
        <div className="form-head">
          <div className="form-code"><span>Thống kê</span><span>Lộ trình</span></div>
          <h1 id="page-title">Mục tiêu thi</h1>
          <p>Chọn kỳ thi và ngày thi, hệ thống tính số từ cần học mỗi ngày từ tiến độ thật của bạn.</p>
        </div>
        <RemoteState queries={[goal]}>
          <GoalEditor key={goal.data ? `${goal.data.version}` : 'new'} g={goal.data} />
        </RemoteState>
      </article>
    </div>
  );
}

function GoalEditor({ g }) {
  const client = useQueryClient();
  const { data: user } = useMe();
  const tomorrow = new Date(localDate(new Date(), user?.muiGio));
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const minExamDate = tomorrow.toISOString().slice(0, 10);
  const [form, setForm] = useState(g
    ? { kyThi: g.kyThi, diemMucTieu: g.diemMucTieu || '', ngayThi: g.ngayThi, soTuMucTieu: g.soTuMucTieu }
    : { kyThi: 'IELTS', diemMucTieu: '', ngayThi: '', soTuMucTieu: SUGGEST.IELTS });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm(f => ({ ...f, [key]: value, ...(key === 'kyThi' && !g ? { soTuMucTieu: SUGGEST[value] } : {}) }));

  async function save(event) {
    event.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await apiFetch('/api/v1/me/exam-goal', { method: 'PUT', body: JSON.stringify({ ...form, soTuMucTieu: Number(form.soTuMucTieu) }) });
      client.setQueryData(['exam-goal'], res);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function remove() {
    await apiFetch('/api/v1/me/exam-goal', { method: 'DELETE' });
    client.setQueryData(['exam-goal'], null);
  }

  return (
          <div className={styles.grid}>
            <form className={styles.panel} onSubmit={save}>
              <div className="field">
                <label className="field-label" htmlFor="ky-thi">Kỳ thi</label>
                <select id="ky-thi" className="input" value={form.kyThi} onChange={e => set('kyThi', e.target.value)}>
                  <option value="IELTS">IELTS</option><option value="TOEIC">TOEIC</option><option value="KHAC">Khác</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="diem">Điểm mục tiêu</label>
                <input id="diem" className="input" maxLength={10} value={form.diemMucTieu} onChange={e => set('diemMucTieu', e.target.value)} placeholder="6.5 hoặc 750" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="ngay-thi">Ngày thi</label>
                <input id="ngay-thi" className="input" type="date" min={minExamDate} required value={form.ngayThi} onChange={e => set('ngayThi', e.target.value)} />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="so-tu">Số từ cần biết</label>
                <input id="so-tu" className="input" type="number" min={100} max={20000} required value={form.soTuMucTieu} onChange={e => set('soTuMucTieu', e.target.value)} />
                <p className="field-hint">Gợi ý: IELTS 6.5 khoảng 4.000 từ, TOEIC 750 khoảng 3.000 từ.</p>
              </div>
              {error && <p role="alert" className="notice notice-danger">{error}</p>}
              <div className={styles.row}>
                <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu mục tiêu'}</button>
                {g && <button className="btn btn-quiet" type="button" onClick={remove}>Bỏ mục tiêu</button>}
              </div>
            </form>

            {g && (
              <section className={styles.panel} aria-live="polite">
                <h2>{g.kyThi === 'KHAC' ? 'Kỳ thi' : g.kyThi}{g.diemMucTieu ? ` ${g.diemMucTieu}` : ''} · {day(g.ngayThi)}</h2>
                <div className={styles.stats}>
                  <div className={styles.stat}><span className="small muted">Đã học</span><strong>{fmt(g.soTuDaHoc)}</strong><span className="small">/ {fmt(g.soTuMucTieu)} từ</span></div>
                  <div className={styles.stat}><span className="small muted">Còn lại</span><strong>{g.daQuaNgayThi ? 0 : fmt(g.soNgayConLai)}</strong><span className="small">ngày</span></div>
                  <div className={styles.stat}><span className="small muted">Cần học mỗi ngày</span><strong>{g.soTuMoiNgayCan ?? '–'}</strong><span className="small">từ mới</span></div>
                </div>
                {g.daQuaNgayThi && <p className="notice notice-warning">Ngày thi đã qua, hãy đặt mục tiêu mới.</p>}
                {g.coDuBao ? (
                  <div className={styles.lock}>
                    <p>Tốc độ 14 ngày gần nhất: <strong>{g.tocDoHienTai}</strong> từ mới/ngày.</p>
                    <p>{g.ngayDuKienDat ? <>Với tốc độ này bạn đạt mục tiêu vào <strong>{day(g.ngayDuKienDat)}</strong>.</> : 'Chưa có từ mới nào gần đây nên chưa dự báo được ngày đạt mục tiêu.'}</p>
                    <span className={`stamp ${g.kipHan ? 'stamp-success' : 'stamp-warning'}`}>{g.kipHan ? 'Kịp ngày thi' : 'Chưa kịp, cần tăng tốc'}</span>
                  </div>
                ) : (
                  <div className={styles.lock}>
                    <p>Gói Pro dự báo ngày bạn đạt mục tiêu theo tốc độ học thật và báo trước nếu không kịp ngày thi.</p>
                    <GuardedAction feature="CA_NHAN_HOA">Xem dự báo</GuardedAction>
                  </div>
                )}
              </section>
            )}
          </div>
  );
}
