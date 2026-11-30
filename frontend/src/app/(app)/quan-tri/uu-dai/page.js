'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ErrorState, Icon } from '@/components/ui';
import { apiFetch } from '@/lib/api-client';
import { num } from '@/lib/admin-dashboard.mjs';
import { REASON_MAX, reasonError } from '@/lib/admin-ops.mjs';

const INFO = {
  DUNG_THU: ['Dùng thử', 'Mở cho người học đã học đủ số ngày tối thiểu; miễn phí toàn bộ trong số ngày dùng thử.'],
  HSSV: ['Ưu đãi học sinh, sinh viên', 'Giảm giá cho người xác minh bằng email trường thuộc danh sách tên miền.'],
};

const toForm = offer => ({
  goiMa: offer.goiMa,
  phanTramGiam: String(offer.phanTramGiam),
  soNgay: String(offer.soNgay),
  soSuatToiDa: offer.soSuatToiDa == null ? '' : String(offer.soSuatToiDa),
  tenMien: (offer.tenMien || []).join('\n'),
  hoatDong: offer.hoatDong,
  soNgayHocToiThieu: String(offer.soNgayHocToiThieu),
});

const intIn = (value, min, max) => /^\d+$/.test(String(value).trim()) && Number(value) >= min && Number(value) <= max;

function validate(ma, form) {
  const errors = {};
  if (!form.goiMa) errors.goiMa = 'Chọn gói áp dụng';
  if (!intIn(form.soNgay, 1, 730)) errors.soNgay = 'Số ngày từ 1 đến 730';
  if (ma === 'DUNG_THU' && !intIn(form.soNgayHocToiThieu, 0, 60)) errors.soNgayHocToiThieu = 'Số ngày học tối thiểu từ 0 đến 60';
  if (ma !== 'DUNG_THU' && !intIn(form.phanTramGiam, 1, 100)) errors.phanTramGiam = 'Phần trăm giảm từ 1 đến 100';
  if (ma !== 'DUNG_THU' && form.soSuatToiDa.trim() && !intIn(form.soSuatToiDa, 1, 1_000_000_000)) errors.soSuatToiDa = 'Số suất phải lớn hơn 0, để trống nếu không giới hạn';
  if (ma !== 'DUNG_THU' && domains(form.tenMien).length > 30) errors.tenMien = 'Tối đa 30 tên miền';
  return errors;
}

const domains = text => [...new Set(text.split(/[\s,;]+/).map(item => item.trim().toLowerCase().replace(/^@/, '')).filter(Boolean))];

function body(ma, form, offer, lyDo) {
  return {
    goiMa: form.goiMa,
    phanTramGiam: ma === 'DUNG_THU' ? 100 : Number(form.phanTramGiam),
    soNgay: Number(form.soNgay),
    soSuatToiDa: ma === 'DUNG_THU' || !form.soSuatToiDa.trim() ? null : Number(form.soSuatToiDa),
    tenMien: ma === 'DUNG_THU' ? null : domains(form.tenMien),
    hoatDong: form.hoatDong,
    soNgayHocToiThieu: ma === 'DUNG_THU' ? Number(form.soNgayHocToiThieu) : null,
    lyDo: lyDo.trim(),
    version: offer.version ?? 0,
  };
}

function OfferCard({ offer, plans, onConflict }) {
  const client = useQueryClient();
  const ma = offer.ma;
  const [form, setForm] = useState(() => toForm(offer));
  const [lyDo, setLyDo] = useState('');
  const [touched, setTouched] = useState(false);
  const [notice, setNotice] = useState(null);
  const errors = validate(ma, form);
  const reasonMsg = reasonError(lyDo);
  const initial = toForm(offer);
  const dirty = Object.keys(initial).some(key => String(initial[key]) !== String(form[key]));
  const [title, desc] = INFO[ma] || [ma, ''];

  const mutation = useMutation({
    mutationFn: () => apiFetch(`/api/v1/admin/offers/${ma}`, { method: 'PUT', body: JSON.stringify(body(ma, form, offer, lyDo)) }),
    onSuccess: saved => {
      client.setQueryData(['admin-offers'], list => (list || []).map(item => (item.ma === saved.ma ? saved : item)));
      setForm(toForm(saved));
      setLyDo('');
      setTouched(false);
      setNotice({ tone: 'ok', text: 'Đã lưu ưu đãi. Thay đổi áp dụng ngay và đã ghi nhật ký quản trị.' });
    },
    onError: err => {
      if (err.code === 'VERSION_CONFLICT' || err.status === 409) {
        onConflict().then(result => { const fresh = result.data?.find(item => item.ma === ma); if (fresh) setForm(toForm(fresh)); });
        setNotice({ tone: 'bad', text: 'Ưu đãi vừa được sửa ở nơi khác. Đã tải lại số mới, hãy nhập lại thay đổi.' });
      } else {
        const field = err.fieldErrors?.[0];
        setNotice({ tone: 'bad', text: field?.message || err.message });
      }
    },
  });

  const save = event => {
    event.preventDefault();
    setTouched(true);
    setNotice(null);
    if (!dirty || Object.keys(errors).length || reasonMsg) return;
    mutation.mutate();
  };
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const field = (key, label, hint, props = {}) => (
    <div>
      <label className="adm-label" htmlFor={`${ma}-${key}`}>{label}</label>
      <input id={`${ma}-${key}`} className="adm-input" type="number" inputMode="numeric" step={1} value={form[key]} onChange={event => set(key, event.target.value)}
        aria-invalid={touched && !!errors[key]} aria-describedby={`${ma}-${key}-hint`} style={{ width: '100%' }} {...props} />
      <p id={`${ma}-${key}-hint`} className={touched && errors[key] ? 'adm-error' : 'adm-hint'}>{touched && errors[key] ? errors[key] : hint}</p>
    </div>
  );

  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <h2>{title}</h2>
        <span className={`adm-pill adm-pill-${offer.hoatDong ? 'ok' : 'warn'}`}>{offer.hoatDong ? 'Đang mở' : 'Đang tắt'}</span>
        <span className="adm-sub">{desc}</span>
      </div>
      <form onSubmit={save} noValidate className="adm-card-body" style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div>
            <label className="adm-label" htmlFor={`${ma}-goiMa`}>Gói áp dụng</label>
            <select id={`${ma}-goiMa`} className="adm-input" value={form.goiMa} onChange={event => set('goiMa', event.target.value)} style={{ width: '100%' }}>
              {!plans.some(plan => plan.ma === form.goiMa) && <option value={form.goiMa}>{offer.tenGoi || form.goiMa}</option>}
              {plans.map(plan => <option key={plan.ma} value={plan.ma}>{plan.ten}</option>)}
            </select>
            <p className="adm-hint">Chỉ chọn được gói trả phí.</p>
          </div>
          {field('soNgay', ma === 'DUNG_THU' ? 'Số ngày dùng thử' : 'Số ngày áp dụng', '1–730 ngày.', { min: 1, max: 730 })}
          {ma === 'DUNG_THU'
            ? field('soNgayHocToiThieu', 'Số ngày học tối thiểu', 'Số ngày đã học cần có trước khi được mời dùng thử (0–60).', { min: 0, max: 60 })
            : <>
              {field('phanTramGiam', 'Phần trăm giảm', '1–100%.', { min: 1, max: 100 })}
              {field('soSuatToiDa', 'Số suất tối đa', `Đã dùng ${num(offer.soSuatDaDung)} suất. Để trống nếu không giới hạn.`, { min: 1 })}
            </>}
        </div>
        {ma !== 'DUNG_THU' && (
          <div>
            <label className="adm-label" htmlFor={`${ma}-tenMien`}>Tên miền email trường</label>
            <textarea id={`${ma}-tenMien`} className="adm-textarea" rows={3} value={form.tenMien} onChange={event => set('tenMien', event.target.value)}
              aria-invalid={touched && !!errors.tenMien} aria-describedby={`${ma}-tenMien-hint`} placeholder="edu.vn&#10;hcmus.edu.vn" />
            <p id={`${ma}-tenMien-hint`} className={touched && errors.tenMien ? 'adm-error' : 'adm-hint'}>{touched && errors.tenMien ? errors.tenMien : `Mỗi dòng một tên miền · ${domains(form.tenMien).length}/30.`}</p>
          </div>
        )}
        {ma === 'DUNG_THU' && <p className="adm-hint">Dùng thử luôn miễn phí 100% và không giới hạn suất; mỗi tài khoản dùng một lần.</p>}
        <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={form.hoatDong} onChange={event => set('hoatDong', event.target.checked)} />
          <span>Đang mở cho người học</span>
        </label>
        <div>
          <label className="adm-label" htmlFor={`${ma}-lyDo`}>Lý do thay đổi</label>
          <textarea id={`${ma}-lyDo`} className="adm-textarea" rows={2} value={lyDo} onChange={event => setLyDo(event.target.value)}
            aria-invalid={touched && !!reasonMsg} aria-describedby={`${ma}-lyDo-hint`} placeholder="Ví dụ: Giảm số ngày học tối thiểu để mời người mới dùng thử sớm hơn." />
          <p id={`${ma}-lyDo-hint`} className={touched && reasonMsg ? 'adm-error' : 'adm-hint'}>{touched && reasonMsg ? reasonMsg : `${lyDo.trim().length}/${REASON_MAX} ký tự · bắt buộc, ghi vào nhật ký quản trị.`}</p>
        </div>
        {touched && !dirty && <p className="adm-error" role="alert">Chưa có thay đổi nào.</p>}
        {notice && <p className={`adm-notice adm-notice-${notice.tone}`} role={notice.tone === 'bad' ? 'alert' : 'status'}><Icon name={notice.tone === 'bad' ? 'alert' : 'check'} />{notice.text}</p>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="adm-muted">{dirty ? 'Có thay đổi chưa lưu.' : 'Sửa ô rồi lưu.'}</span>
          <button type="button" className="adm-btn" style={{ marginLeft: 'auto' }} disabled={!dirty || mutation.isPending} onClick={() => { setForm(toForm(offer)); setTouched(false); setNotice(null); }}>Hoàn tác</button>
          <button type="submit" className="adm-btn adm-btn-primary" disabled={mutation.isPending}>{mutation.isPending ? 'Đang lưu…' : 'Lưu ưu đãi'}</button>
        </div>
      </form>
    </section>
  );
}

export default function AdminOffersPage() {
  const offers = useQuery({ queryKey: ['admin-offers'], queryFn: () => apiFetch('/api/v1/admin/offers') });
  const plans = useQuery({ queryKey: ['billing-plans'], queryFn: () => apiFetch('/api/v1/billing/plans'), staleTime: 300000 });
  const paid = (Array.isArray(plans.data) ? plans.data : plans.data?.items || []).filter(plan => plan.giaThang > 0);

  return (
    <div className="adm-page">
      <div className="adm-head">
        <div>
          <h1>Ưu đãi</h1>
          <p>Chỉnh dùng thử và ưu đãi học sinh, sinh viên. Mỗi lần lưu cần lý do và được ghi nhật ký.</p>
        </div>
        <Link className="adm-btn adm-btn-sm" href="/quan-tri/nhat-ky?loai=CHUONG_TRINH_UU_DAI"><Icon name="clock" />Lịch sử sửa</Link>
      </div>
      {offers.isLoading ? <div className="adm-empty" role="status">Đang tải ưu đãi…</div> : offers.isError ? (
        <ErrorState title="Chưa tải được ưu đãi" description={offers.error?.message} onRetry={() => offers.refetch()} />
      ) : offers.data?.length ? offers.data.map(offer => (
        <OfferCard key={offer.ma} offer={offer} plans={paid} onConflict={offers.refetch} />
      )) : <div className="adm-empty">Chưa có chương trình ưu đãi.</div>}
    </div>
  );
}
