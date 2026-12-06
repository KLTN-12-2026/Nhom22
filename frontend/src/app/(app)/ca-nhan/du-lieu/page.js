'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch, resetCsrf } from '@/lib/api-client';
import { saveDownload } from '@/lib/xlsx.mjs';
import { Icon, useToast } from '@/components/ui';
import styles from './page.module.css';
import { DELETION_POLICY, EXPORT_GROUPS, exportFilename } from '@/lib/privacy-data.mjs';

const fmtDateTime = iso => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'medium', timeStyle: 'short' });

function ExportSection() {
  const { toast } = useToast();
  const [last, setLast] = useState(null);
  const download = useMutation({
    mutationFn: () => apiFetch('/api/v1/me/data-export', { responseType: 'blob' }),
    onSuccess: blob => {
      const at = new Date();
      saveDownload(blob, exportFilename(at));
      setLast(at.toISOString());
      toast('Đã tải tệp dữ liệu của bạn', { variant: 'success' });
    },
    onError: error => toast(error.status === 429 ? 'Bạn đã tải nhiều lần trong một giờ, hãy thử lại sau.' : error.message, { variant: 'error' }),
  });

  return (
    <section className={styles.section} aria-labelledby="export-title">
      <h2 id="export-title">Tải dữ liệu của tôi</h2>
        <p>Một tệp JSON gồm mọi dữ liệu gắn với tài khoản. Không chứa mật khẩu, mã phiên hay đường dẫn tệp nội bộ.</p>
        <ul className={styles.groups}>
          {EXPORT_GROUPS.map(group => <li key={group.title}><b>{group.title}</b><span>{group.items}</span></li>)}
        </ul>
        <div className={styles.actions}>
          <button type="button" className="btn btn-primary" onClick={() => download.mutate()} disabled={download.isPending} aria-busy={download.isPending}>
            <Icon name="download" />{download.isPending ? 'Đang chuẩn bị tệp…' : 'Tải tệp JSON'}
          </button>
          {last && <span className="muted small" role="status">Đã tải lúc {fmtDateTime(last)}</span>}
        </div>
        <p className="muted small">Tối đa 5 lần mỗi giờ. Mỗi mục lấy tối đa 20.000 dòng đầu theo thứ tự tạo; tệp ghi rõ mục nào bị cắt.</p>
    </section>
  );
}

function Policy() {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption className="sr-only">Chính sách xử lý dữ liệu khi xóa tài khoản</caption>
        <thead><tr><th scope="col">Dữ liệu</th><th scope="col">Xử lý</th></tr></thead>
        <tbody>{DELETION_POLICY.map(([what, how]) => <tr key={what}><td>{what}</td><td>{how}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function Done({ result }) {
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return (
    <section className={`${styles.section} ${styles.danger}`} aria-labelledby="deleted-title">
      <h2 id="deleted-title" ref={heading} tabIndex={-1}>Đã nhận yêu cầu xóa tài khoản</h2>
      <dl className="kv">
        <dt>Mã yêu cầu</dt><dd>{result.id}</dd>
        <dt>Phạm vi</dt><dd>{result.phamVi === 'TAI_KHOAN' ? 'Toàn bộ tài khoản' : result.phamVi}</dd>
        <dt>Trạng thái</dt><dd><span className="stamp stamp-warning">{result.trangThai === 'CHO_XU_LY' ? 'Chờ xử lý' : result.trangThai}</span></dd>
        <dt>Gửi lúc</dt><dd>{fmtDateTime(result.yeuCauAt)}</dd>
      </dl>
      <p className="notice notice-warning" role="status"><Icon name="alert" /><span>Bạn đã được đăng xuất trên mọi thiết bị. Email xác nhận sẽ gửi khi xóa xong. Đăng nhập lại sẽ báo tài khoản bị khóa.</span></p>
      <div className={styles.actions}><button type="button" className="btn btn-secondary" onClick={() => window.location.assign('/')}>Về trang chủ</button></div>
    </section>
  );
}

function DeletionSection({ me }) {
  const client = useQueryClient();
  const [step, setStep] = useState(0);
  const [understood, setUnderstood] = useState(false);
  const [form, setForm] = useState({ xacNhan: '', matKhau: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [result, setResult] = useState(null);
  const isAdmin = me?.vaiTro?.includes('ADMIN');

  const submit = useMutation({
    mutationFn: body => apiFetch('/api/v1/me/deletion-requests', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: data => {
      resetCsrf();
      client.cancelQueries();
      setResult(data);
    },
    onError: error => {
      const fields = {};
      (error.fieldErrors || []).forEach(item => { fields[item.field] = item.message; });
      setErrors(fields);
      setFormError(Object.keys(fields).length ? '' : error.message);
    },
  });

  if (result) return <Done result={result} />;

  const onSubmit = event => {
    event.preventDefault();
    const next = {};
    if (!form.xacNhan.trim()) next.xacNhan = 'Nhập email của tài khoản để xác nhận';
    else if (me?.email && form.xacNhan.trim().toLowerCase() !== me.email.toLowerCase()) next.xacNhan = 'Email chưa khớp với tài khoản đang đăng nhập';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length || submit.isPending) return;
    submit.mutate({ xacNhan: form.xacNhan.trim(), matKhau: form.matKhau || null });
  };

  return (
    <section className={`${styles.section} ${styles.danger}`} aria-labelledby="delete-title">
      <h2 id="delete-title">Xóa tài khoản</h2>
      <p>Gửi yêu cầu là khóa đăng nhập ngay và đăng xuất mọi thiết bị. Không thể hoàn tác. Nên tải dữ liệu trước khi xóa.</p>
      {isAdmin && <p className="notice notice-warning"><Icon name="alert" /><span>Tài khoản quản trị: nếu bạn là quản trị viên cuối cùng, yêu cầu sẽ bị từ chối. Hãy cấp quyền quản trị cho người khác trước.</span></p>}

      {step === 0 && <div className={styles.actions}><button type="button" className="btn btn-danger" onClick={() => setStep(1)}>Xem phạm vi và tiếp tục</button></div>}

      {step === 1 && <>
        <p className={styles.step}>Bước 1/2 · Đọc phạm vi</p>
        <Policy />
        <label className="choice choice-card">
          <input type="checkbox" checked={understood} onChange={event => setUnderstood(event.target.checked)} />
          <span className="bubble box" aria-hidden="true"><Icon name="check" className="box-check" /></span>
          <span className="choice-body"><span className="choice-title">Tôi hiểu dữ liệu trên sẽ bị xóa và không khôi phục được</span></span>
        </label>
        <div className={styles.actions}>
          <button type="button" className="btn btn-secondary" onClick={() => { setStep(0); setUnderstood(false); }}>Hủy</button>
          <button type="button" className="btn btn-danger" disabled={!understood} onClick={() => setStep(2)}>Tiếp tục</button>
        </div>
      </>}

      {step === 2 && <form className={styles.form} onSubmit={onSubmit} noValidate>
        <p className={styles.step}>Bước 2/2 · Xác nhận danh tính</p>
        <div data-form-error hidden={!formError} role="alert">{formError}</div>
        <div className="field" data-invalid={errors.xacNhan ? '' : undefined}>
          <label className="field-label" htmlFor="del-email">Email tài khoản</label>
          <input id="del-email" className="input" type="email" autoComplete="off" maxLength={255} value={form.xacNhan}
            aria-invalid={!!errors.xacNhan} aria-describedby="del-email-err" onChange={event => setForm({ ...form, xacNhan: event.target.value })} />
          <p className="field-error" id="del-email-err">{errors.xacNhan}</p>
        </div>
        <div className="field" data-invalid={errors.matKhau ? '' : undefined}>
          <label className="field-label" htmlFor="del-password">Mật khẩu</label>
          <input id="del-password" className="input" type="password" autoComplete="current-password" maxLength={100} value={form.matKhau}
            aria-invalid={!!errors.matKhau} aria-describedby="del-password-hint del-password-err" onChange={event => setForm({ ...form, matKhau: event.target.value })} />
          <p className="field-hint" id="del-password-hint">Bỏ trống nếu bạn chỉ đăng nhập bằng Google.</p>
          <p className="field-error" id="del-password-err">{errors.matKhau}</p>
        </div>
        <div className={styles.actions}>
          <button type="button" className="btn btn-secondary" onClick={() => setStep(1)} disabled={submit.isPending}>Quay lại</button>
          <button type="submit" className="btn btn-danger" disabled={submit.isPending} aria-busy={submit.isPending}>{submit.isPending ? 'Đang gửi…' : 'Xóa vĩnh viễn tài khoản'}</button>
        </div>
      </form>}
    </section>
  );
}

export default function DataPage() {
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: () => apiFetch('/api/v1/me') });
  return <>
    <div className="form-head">
      <div className="form-code"><span>Tài khoản</span><span>Dữ liệu</span></div>
      <h1 id="page-title">Dữ liệu và tài khoản</h1>
      <p>Tải bản sao dữ liệu của bạn hoặc xóa hẳn tài khoản. <Link className="touch-link" href="/chinh-sach">Đọc chính sách dữ liệu</Link></p>
    </div>
    <ExportSection />
    <DeletionSection me={me} />
  </>;
}
