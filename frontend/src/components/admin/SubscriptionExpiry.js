'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Icon, Modal, useToast } from '@/components/ui';
import { apiFetch } from '@/lib/api-client';
import { billingKeys } from '@/lib/billing-api';
import { REASON_MAX, reasonError } from '@/lib/admin-ops.mjs';

const pad = n => String(n).padStart(2, '0');
const toLocal = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
const fullTime = iso => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const QUICK = [[7, '+7 ngày'], [30, '+30 ngày'], [90, '+90 ngày'], [365, '+1 năm']];

function ExpiryForm({ subscription, onClose }) {
  const client = useQueryClient();
  const { toast } = useToast();
  const [value, setValue] = useState(() => toLocal(new Date(subscription.expiry)));
  const [lyDo, setLyDo] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const reasonMsg = reasonError(lyDo);
  const picked = value ? new Date(value) : null;
  const valueMsg = !picked || Number.isNaN(picked.getTime()) ? 'Chọn thời điểm hết hạn' : '';
  const base = () => Math.max(Date.now(), Date.parse(subscription.expiry));
  const mutation = useMutation({
    mutationFn: () => apiFetch(`/api/v1/admin/subscriptions/${encodeURIComponent(subscription.id)}/expiry`, {
      method: 'PATCH', body: JSON.stringify({ hetHanAt: picked.toISOString(), lyDo: lyDo.trim(), version: subscription.version ?? 0 }),
    }),
    onSuccess: saved => {
      client.invalidateQueries({ queryKey: billingKeys.admin });
      toast(`Đã đổi hạn gói của ${subscription.name} đến ${fullTime(saved.hetHanAt)}.`, { variant: 'success' });
      onClose();
    },
    onError: err => {
      if (err.status === 409) client.invalidateQueries({ queryKey: billingKeys.admin });
      setError(err.status === 409 && err.code === 'VERSION_CONFLICT' ? 'Gói vừa được thay đổi ở nơi khác. Đã tải lại danh sách, hãy mở lại.' : err.fieldErrors?.[0]?.message || err.message);
    },
  });
  const submit = event => {
    event.preventDefault();
    setTouched(true);
    setError('');
    if (valueMsg || reasonMsg) return;
    mutation.mutate();
  };
  return (
    <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 14 }}>
      <dl className="adm-kv">
        <dt>Người dùng</dt><dd>{subscription.name}<br /><span className="adm-muted">{subscription.email}</span></dd>
        <dt>Gói</dt><dd>{subscription.planName || subscription.plan}</dd>
        <dt>Hết hạn hiện tại</dt><dd>{fullTime(subscription.expiry)}</dd>
      </dl>
      <div>
        <label className="adm-label" htmlFor="expiry-at">Hết hạn mới</label>
        <input id="expiry-at" className="adm-input" type="datetime-local" value={value} onChange={event => setValue(event.target.value)} aria-invalid={touched && !!valueMsg} aria-describedby="expiry-at-hint" style={{ width: '100%' }} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {QUICK.map(([days, label]) => <button key={days} type="button" className="adm-btn adm-btn-sm" onClick={() => setValue(toLocal(new Date(base() + days * 86400000)))}>{label}</button>)}
        </div>
        <p id="expiry-at-hint" className={touched && valueMsg ? 'adm-error' : 'adm-hint'}>{touched && valueMsg ? valueMsg : 'Giờ Việt Nam. Nút nhanh cộng từ hạn hiện tại (hoặc từ bây giờ nếu gói đã hết hạn). Chọn ngày trong quá khứ để kết thúc gói sớm.'}</p>
      </div>
      <div>
        <label className="adm-label" htmlFor="expiry-reason">Lý do</label>
        <textarea id="expiry-reason" className="adm-textarea" rows={2} value={lyDo} onChange={event => setLyDo(event.target.value)} aria-invalid={touched && !!reasonMsg} aria-describedby="expiry-reason-hint" placeholder="Ví dụ: Bù 7 ngày do hệ thống gián đoạn ngày 20/11." />
        <p id="expiry-reason-hint" className={touched && reasonMsg ? 'adm-error' : 'adm-hint'}>{touched && reasonMsg ? reasonMsg : `${lyDo.trim().length}/${REASON_MAX} ký tự · ghi vào nhật ký quản trị.`}</p>
      </div>
      {error && <p className="adm-notice adm-notice-bad" role="alert"><Icon name="alert" />{error}</p>}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button type="button" className="adm-btn" onClick={onClose} disabled={mutation.isPending}>Hủy</button>
        <button type="submit" className="adm-btn adm-btn-primary" disabled={mutation.isPending}>{mutation.isPending ? 'Đang lưu…' : 'Lưu hạn mới'}</button>
      </div>
    </form>
  );
}

export function ExpiryDialog({ subscription, onClose }) {
  return (
    <Modal isOpen={!!subscription} onClose={onClose} title="Đổi hạn gói">
      {subscription && <ExpiryForm key={`${subscription.id}-${subscription.version}`} subscription={subscription} onClose={onClose} />}
    </Modal>
  );
}

function CheckForm({ onClose }) {
  const client = useQueryClient();
  const [lyDo, setLyDo] = useState('');
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const reasonMsg = reasonError(lyDo);
  const mutation = useMutation({
    mutationFn: () => apiFetch('/api/v1/admin/subscriptions/expiry-check', { method: 'POST', body: JSON.stringify({ lyDo: lyDo.trim() }) }),
    onSuccess: data => { setResult(data); client.invalidateQueries({ queryKey: billingKeys.admin }); },
    onError: err => setError(err.fieldErrors?.[0]?.message || err.message),
  });
  if (result) {
    return (
      <div style={{ display: 'grid', gap: 14 }}>
        <p className="adm-notice adm-notice-ok" role="status"><Icon name="check" />Đã chạy kiểm tra hết hạn.</p>
        <dl className="adm-kv">
          <dt>Nhắc sắp hết hạn</dt><dd>{result.soNhacSapHetHan} người dùng</dd>
          <dt>Chuyển sang hết hạn</dt><dd>{result.soChuyenHetHan} gói</dd>
          <dt>Đơn chờ quá hạn</dt><dd>{result.soDonHetHan} đơn</dd>
        </dl>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="adm-btn adm-btn-primary" onClick={onClose}>Xong</button></div>
      </div>
    );
  }
  return (
    <form onSubmit={event => { event.preventDefault(); setTouched(true); setError(''); if (!reasonMsg) mutation.mutate(); }} noValidate style={{ display: 'grid', gap: 14 }}>
      <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 13.5 }}>Tác vụ này vẫn chạy tự động mỗi ngày. Chạy tay để ngay lập tức: gửi nhắc gói sắp hết hạn, chuyển các gói quá hạn sang “Hết hạn” và đóng đơn thanh toán treo.</p>
      <div>
        <label className="adm-label" htmlFor="check-reason">Lý do</label>
        <textarea id="check-reason" className="adm-textarea" rows={2} autoFocus value={lyDo} onChange={event => setLyDo(event.target.value)} aria-invalid={touched && !!reasonMsg} aria-describedby="check-reason-hint" placeholder="Ví dụ: Tác vụ đêm qua lỗi, chạy lại để cập nhật trạng thái gói." />
        <p id="check-reason-hint" className={touched && reasonMsg ? 'adm-error' : 'adm-hint'}>{touched && reasonMsg ? reasonMsg : `${lyDo.trim().length}/${REASON_MAX} ký tự · ghi vào nhật ký quản trị.`}</p>
      </div>
      {error && <p className="adm-notice adm-notice-bad" role="alert"><Icon name="alert" />{error}</p>}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button type="button" className="adm-btn" onClick={onClose} disabled={mutation.isPending}>Hủy</button>
        <button type="submit" className="adm-btn adm-btn-primary" disabled={mutation.isPending}>{mutation.isPending ? 'Đang chạy…' : 'Chạy kiểm tra'}</button>
      </div>
    </form>
  );
}

export function ExpiryCheckButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="adm-btn adm-btn-sm" onClick={() => setOpen(true)}><Icon name="refresh" />Chạy kiểm tra hết hạn</button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Chạy kiểm tra hết hạn">
        {open && <CheckForm onClose={() => setOpen(false)} />}
      </Modal>
    </>
  );
}
