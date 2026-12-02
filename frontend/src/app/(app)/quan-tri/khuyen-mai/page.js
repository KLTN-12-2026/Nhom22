'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Icon, Modal, useToast } from '@/components/ui';
import { AdminTable } from '@/components/admin/AdminTable';
import { AdminPageHead, Pill } from '@/components/admin/AdminPageHead';
import { apiFetch } from '@/lib/api-client';
import { num } from '@/lib/admin-dashboard.mjs';
import { REASON_MAX, reasonError } from '@/lib/admin-ops.mjs';

const PAGE_SIZE = 20;
const TABS = [['', 'Tất cả'], ['true', 'Đang bật'], ['false', 'Đang tắt']];
const CYCLE = { THANG: 'Gói tháng', NAM: 'Gói năm' };
const pad = n => String(n).padStart(2, '0');
const toLocal = iso => { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fullTime = iso => (iso ? new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—');
const money = v => `${Number(v || 0).toLocaleString('vi-VN')} ₫`;
const intIn = (value, min, max) => /^\d+$/.test(String(value).trim()) && Number(value) >= min && Number(value) <= max;

function phase(p, now = Date.now()) {
  if (!p.hoatDong) return ['Đang tắt', 'mute'];
  if (Date.parse(p.ketThucAt) <= now) return ['Đã kết thúc', 'mute'];
  if (Date.parse(p.batDauAt) > now) return ['Sắp diễn ra', 'acc'];
  if (p.tongLuot != null && p.soLuotDaDung >= p.tongLuot) return ['Hết lượt', 'warn'];
  return ['Đang chạy', 'ok'];
}

const blank = () => {
  const start = new Date();
  start.setSeconds(0, 0);
  const end = new Date(start.getTime() + 30 * 86400000);
  return { ma: '', ten: '', loaiGiam: 'PHAN_TRAM', giaTri: '10', goiMa: '', chuKy: '', batDauAt: toLocal(start.toISOString()), ketThucAt: toLocal(end.toISOString()), tongLuot: '', luotMoiNguoi: '1', chiLanDau: false, hoatDong: true };
};
const toForm = p => ({ ma: p.ma || '', ten: p.ten, loaiGiam: p.loaiGiam, giaTri: String(p.giaTri), goiMa: p.goiMa || '', chuKy: p.chuKy || '', batDauAt: toLocal(p.batDauAt), ketThucAt: toLocal(p.ketThucAt), tongLuot: p.tongLuot == null ? '' : String(p.tongLuot), luotMoiNguoi: String(p.luotMoiNguoi), chiLanDau: p.chiLanDau, hoatDong: p.hoatDong });

function validate(f) {
  const e = {};
  if (!/^[A-Z0-9_-]{3,30}$/.test(f.ma.trim().toUpperCase())) e.ma = 'Mã gồm 3–30 ký tự chữ in hoa, số, gạch ngang hoặc gạch dưới';
  if (!f.ten.trim()) e.ten = 'Nhập tên khuyến mãi';
  else if (f.ten.trim().length > 100) e.ten = 'Tên tối đa 100 ký tự';
  if (f.loaiGiam === 'PHAN_TRAM' ? !intIn(f.giaTri, 1, 100) : !intIn(f.giaTri, 1, 100000000)) e.giaTri = f.loaiGiam === 'PHAN_TRAM' ? 'Phần trăm từ 1 đến 100' : 'Số tiền từ 1 đến 100.000.000 ₫';
  if (!f.batDauAt) e.batDauAt = 'Chọn thời điểm bắt đầu';
  if (!f.ketThucAt) e.ketThucAt = 'Chọn thời điểm kết thúc';
  else if (f.batDauAt && new Date(f.ketThucAt) <= new Date(f.batDauAt)) e.ketThucAt = 'Kết thúc phải sau bắt đầu';
  if (f.tongLuot.trim() && !intIn(f.tongLuot, 1, 1000000000)) e.tongLuot = 'Tổng lượt phải lớn hơn 0, để trống nếu không giới hạn';
  if (!intIn(f.luotMoiNguoi, 1, 100)) e.luotMoiNguoi = 'Mỗi người từ 1 đến 100 lượt';
  return e;
}

function PromotionForm({ item, plans, onClose }) {
  const client = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState(() => (item ? toForm(item) : blank()));
  const [lyDo, setLyDo] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const [serverErrors, setServerErrors] = useState({});
  const errors = { ...validate(form), ...serverErrors };
  const reasonMsg = reasonError(lyDo);
  const set = (key, value) => { setForm(current => ({ ...current, [key]: value })); setServerErrors(current => ({ ...current, [key]: undefined })); };
  const mutation = useMutation({
    mutationFn: () => apiFetch(item ? `/api/v1/admin/promotions/${encodeURIComponent(item.id)}` : '/api/v1/admin/promotions', {
      method: item ? 'PUT' : 'POST',
      body: JSON.stringify({
        ma: form.ma.trim().toUpperCase(), ten: form.ten.trim(), loaiGiam: form.loaiGiam, giaTri: Number(form.giaTri),
        goiMa: form.goiMa || null, chuKy: form.chuKy || null,
        batDauAt: new Date(form.batDauAt).toISOString(), ketThucAt: new Date(form.ketThucAt).toISOString(),
        tongLuot: form.tongLuot.trim() ? Number(form.tongLuot) : null, luotMoiNguoi: Number(form.luotMoiNguoi),
        chiLanDau: form.chiLanDau, hoatDong: form.hoatDong, lyDo: lyDo.trim(), version: item ? item.version ?? 0 : null,
      }),
    }),
    onSuccess: saved => {
      client.invalidateQueries({ queryKey: ['admin-promotions'] });
      toast(item ? `Đã lưu mã ${saved.ma}.` : `Đã tạo mã ${saved.ma}.`, { variant: 'success' });
      onClose();
    },
    onError: err => {
      if (err.status === 409 && err.code === 'VERSION_CONFLICT') {
        client.invalidateQueries({ queryKey: ['admin-promotions'] });
        setError('Khuyến mãi vừa được sửa ở nơi khác. Hãy đóng và mở lại để sửa trên số mới.');
        return;
      }
      const map = Object.fromEntries((err.fieldErrors || []).map(f => [f.field, f.message]));
      setServerErrors(map);
      setError(Object.keys(map).length ? 'Kiểm tra lại các ô được đánh dấu.' : err.message);
    },
  });
  const submit = event => {
    event.preventDefault();
    setTouched(true);
    setError('');
    if (Object.values(validate(form)).length || reasonMsg) return;
    mutation.mutate();
  };
  const show = key => (touched || serverErrors[key]) && errors[key];
  const hint = (key, text) => <p id={`promo-${key}-hint`} className={show(key) ? 'adm-error' : 'adm-hint'}>{show(key) || text}</p>;
  const input = (key, label, text, props = {}) => (
    <div className={props.span ? 'adm-span' : undefined}>
      <label className="adm-label" htmlFor={`promo-${key}`}>{label}</label>
      <input id={`promo-${key}`} className="adm-input" value={form[key]} onChange={event => set(key, event.target.value)} aria-invalid={!!show(key)} aria-describedby={`promo-${key}-hint`} {...{ ...props, span: undefined }} />
      {hint(key, text)}
    </div>
  );
  return (
    <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 14 }}>
      <div className="adm-form-grid">
        {input('ma', 'Mã', 'Người học nhập mã này khi thanh toán.', { placeholder: 'VD: TET2027', style: { textTransform: 'uppercase' }, autoComplete: 'off' })}
        {input('ten', 'Tên khuyến mãi', 'Tối đa 100 ký tự.', { placeholder: 'VD: Ưu đãi Tết 2027' })}
        <div>
          <label className="adm-label" htmlFor="promo-loaiGiam">Kiểu giảm</label>
          <select id="promo-loaiGiam" className="adm-select" value={form.loaiGiam} onChange={event => set('loaiGiam', event.target.value)}>
            <option value="PHAN_TRAM">Theo phần trăm</option>
            <option value="SO_TIEN">Theo số tiền</option>
          </select>
          <p className="adm-hint">{form.loaiGiam === 'PHAN_TRAM' ? 'Giảm theo % giá gói.' : 'Trừ thẳng số tiền vào giá gói.'}</p>
        </div>
        {input('giaTri', form.loaiGiam === 'PHAN_TRAM' ? 'Mức giảm (%)' : 'Mức giảm (₫)', form.loaiGiam === 'PHAN_TRAM' ? '1–100%.' : 'Tối đa 100.000.000 ₫.', { type: 'number', inputMode: 'numeric', min: 1 })}
        <div>
          <label className="adm-label" htmlFor="promo-goiMa">Áp dụng cho gói</label>
          <select id="promo-goiMa" className="adm-select" value={form.goiMa} onChange={event => set('goiMa', event.target.value)}>
            <option value="">Mọi gói trả phí</option>
            {plans.map(plan => <option key={plan.ma} value={plan.ma}>{plan.ten}</option>)}
          </select>
          {hint('goiMa', 'Để trống nếu áp dụng mọi gói.')}
        </div>
        <div>
          <label className="adm-label" htmlFor="promo-chuKy">Chu kỳ</label>
          <select id="promo-chuKy" className="adm-select" value={form.chuKy} onChange={event => set('chuKy', event.target.value)}>
            <option value="">Tháng và năm</option>
            <option value="THANG">Chỉ gói tháng</option>
            <option value="NAM">Chỉ gói năm</option>
          </select>
          <p className="adm-hint">Giới hạn theo chu kỳ thanh toán.</p>
        </div>
        {input('batDauAt', 'Bắt đầu', 'Giờ Việt Nam.', { type: 'datetime-local' })}
        {input('ketThucAt', 'Kết thúc', 'Phải sau thời điểm bắt đầu.', { type: 'datetime-local' })}
        {input('tongLuot', 'Tổng lượt', item ? `Đã dùng ${num(item.soLuotDaDung)} lượt. Để trống nếu không giới hạn.` : 'Để trống nếu không giới hạn.', { type: 'number', inputMode: 'numeric', min: 1 })}
        {input('luotMoiNguoi', 'Lượt mỗi người', '1–100 lượt.', { type: 'number', inputMode: 'numeric', min: 1, max: 100 })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
        <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={form.chiLanDau} onChange={event => set('chiLanDau', event.target.checked)} />Chỉ cho lần mua đầu tiên</label>
        <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={form.hoatDong} onChange={event => set('hoatDong', event.target.checked)} />Bật mã</label>
      </div>
      <div>
        <label className="adm-label" htmlFor="promo-lyDo">Lý do</label>
        <textarea id="promo-lyDo" className="adm-textarea" rows={2} value={lyDo} onChange={event => setLyDo(event.target.value)} aria-invalid={touched && !!reasonMsg} aria-describedby="promo-lyDo-hint" placeholder="Ví dụ: Chạy khuyến mãi dịp Tết cho người mua gói năm." />
        <p id="promo-lyDo-hint" className={touched && reasonMsg ? 'adm-error' : 'adm-hint'}>{touched && reasonMsg ? reasonMsg : `${lyDo.trim().length}/${REASON_MAX} ký tự · ghi vào nhật ký quản trị.`}</p>
      </div>
      {error && <p className="adm-notice adm-notice-bad" role="alert"><Icon name="alert" />{error}</p>}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button type="button" className="adm-btn" onClick={onClose} disabled={mutation.isPending}>Hủy</button>
        <button type="submit" className="adm-btn adm-btn-primary" disabled={mutation.isPending}>{mutation.isPending ? 'Đang lưu…' : item ? 'Lưu thay đổi' : 'Tạo mã'}</button>
      </div>
    </form>
  );
}

export default function PromotionsPage() {
  const [hoatDong, setHoatDong] = useState('');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null);
  const query = useQuery({
    queryKey: ['admin-promotions', hoatDong, page],
    queryFn: () => apiFetch(`/api/v1/admin/promotions?page=${page}&size=${PAGE_SIZE}${hoatDong ? `&hoatDong=${hoatDong}` : ''}`),
    placeholderData: previous => previous,
  });
  const plans = useQuery({ queryKey: ['billing-plans'], queryFn: () => apiFetch('/api/v1/billing/plans'), staleTime: 300000 });
  const paid = (Array.isArray(plans.data) ? plans.data : plans.data?.items || []).filter(plan => plan.giaThang > 0);
  const planName = ma => paid.find(plan => plan.ma === ma)?.ten || ma;
  return (
    <div className="adm-page">
      <AdminPageHead
        title="Mã khuyến mãi"
        description="Tạo và quản lý mã giảm giá người học nhập khi thanh toán. Mỗi lần tạo, sửa cần lý do và được ghi nhật ký."
        actions={<><Link className="adm-btn adm-btn-sm" href="/quan-tri/nhat-ky?loai=KHUYEN_MAI"><Icon name="clock" />Lịch sử sửa</Link><button type="button" className="adm-btn adm-btn-sm adm-btn-primary" onClick={() => setEditing('new')}><Icon name="plus" />Tạo mã</button></>}
      />
      <div className="adm-card">
        <AdminTable
          caption="Mã khuyến mãi"
          rows={query.data?.items || []}
          loading={query.isLoading}
          error={query.isError ? query.error : null}
          onRetry={query.refetch}
          onRowClick={setEditing}
          rowLabel={p => `Mã ${p.ma}`}
          toolbar={
            <div className="adm-seg" role="tablist" aria-label="Lọc trạng thái mã">
              {TABS.map(([value, label]) => <button key={value || 'all'} type="button" role="tab" aria-selected={hoatDong === value} onClick={() => { setHoatDong(value); setPage(0); }}>{label}</button>)}
            </div>
          }
          columns={[
            { key: 'code', header: 'Mã', sortValue: p => p.ma, render: p => <span><b style={{ fontFamily: 'var(--font-form)', letterSpacing: '.04em' }}>{p.ma}</b><br /><span className="adm-muted">{p.ten}</span></span> },
            { key: 'value', header: 'Mức giảm', nowrap: true, sortValue: p => p.giaTri, render: p => (p.loaiGiam === 'PHAN_TRAM' ? `${p.giaTri}%` : money(p.giaTri)) },
            { key: 'scope', header: 'Phạm vi', render: p => <span>{p.goiMa ? planName(p.goiMa) : 'Mọi gói'}{p.chuKy ? ` · ${CYCLE[p.chuKy]}` : ''}{p.chiLanDau ? <><br /><span className="adm-muted">Chỉ lần mua đầu</span></> : null}</span> },
            { key: 'time', header: 'Thời gian', nowrap: true, sortValue: p => Date.parse(p.batDauAt), render: p => <span>{fullTime(p.batDauAt)}<br /><span className="adm-muted">đến {fullTime(p.ketThucAt)}</span></span> },
            { key: 'usage', header: 'Đã dùng', nowrap: true, sortValue: p => p.soLuotDaDung, render: p => `${num(p.soLuotDaDung)}${p.tongLuot != null ? ` / ${num(p.tongLuot)}` : ''}` },
            { key: 'status', header: 'Trạng thái', render: p => { const [label, tone] = phase(p); return <Pill tone={tone}>{label}</Pill>; } },
            { key: 'actions', header: 'Thao tác', srHeader: true, render: p => <div className="adm-row-actions"><button type="button" className="adm-btn adm-btn-sm" onClick={event => { event.stopPropagation(); setEditing(p); }}><Icon name="edit" />Sửa</button></div> },
          ]}
          emptyTitle="Chưa có mã khuyến mãi"
          emptyText="Bấm “Tạo mã” để thêm mã giảm giá đầu tiên."
          pagination={query.data ? { page, size: PAGE_SIZE, totalElements: query.data.totalElements, totalPages: query.data.totalPages, onPageChange: setPage } : null}
        />
      </div>
      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Tạo mã khuyến mãi' : `Sửa mã ${editing?.ma || ''}`} size="lg">
        {editing && <PromotionForm key={editing === 'new' ? 'new' : `${editing.id}-${editing.version}`} item={editing === 'new' ? null : editing} plans={paid} onClose={() => setEditing(null)} />}
      </Modal>
    </div>
  );
}
