'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useMe } from '@/hooks/useMe';
import { Button, ErrorState, Icon, Input, Modal } from '@/components/ui';
import { DELETION_POLICY, finishAccountDeletion, requestAccountDeletion } from '@/lib/account-deletion';
import styles from './page.module.css';

export default function AccountDataPage() {
  const me = useMe();
  const client = useQueryClient();
  const [step, setStep] = useState(0);
  const [acknowledged, setAcknowledged] = useState(false);
  const [values, setValues] = useState({ xacNhan: '', matKhau: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [leaving, setLeaving] = useState(false);
  const sending = useRef(false);
  const emailInput = useRef(null);
  const passwordInput = useRef(null);
  const generalError = useRef(null);
  const trigger = useRef(null);
  const mutation = useMutation({
    mutationFn: requestAccountDeletion,
    retry: false,
    onSuccess: async receipt => {
      setLeaving(true);
      setValues({ xacNhan: '', matKhau: '' });
      let storage;
      try { storage = window.sessionStorage; } catch {}
      await finishAccountDeletion(receipt, client, storage, path => window.location.replace(path));
    },
    onError: error => {
      sending.current = false;
      const field = error.fieldErrors?.find(item => ['xacNhan', 'matKhau'].includes(item.field))?.field;
      requestAnimationFrame(() => {
        if (field === 'xacNhan') emailInput.current?.focus();
        else if (field === 'matKhau') passwordInput.current?.focus();
        else generalError.current?.focus();
      });
    },
  });
  const busy = mutation.isPending || leaving;
  const fieldError = name => mutation.error?.fieldErrors?.find(item => item.field === name)?.message;
  const hasFieldErrors = mutation.error?.fieldErrors?.some(item => ['xacNhan', 'matKhau'].includes(item.field));

  useEffect(() => {
    if (step === 2) emailInput.current?.focus();
  }, [step]);

  const close = () => {
    if (sending.current) return;
    setStep(0);
    setAcknowledged(false);
    setValues({ xacNhan: '', matKhau: '' });
    setEmailError('');
    setShowPassword(false);
    mutation.reset();
    requestAnimationFrame(() => trigger.current?.focus());
  };
  const update = event => {
    setValues(current => ({ ...current, [event.target.name]: event.target.value }));
    setEmailError('');
    if (mutation.isError) mutation.reset();
  };
  const submit = event => {
    event.preventDefault();
    if (sending.current || busy || !acknowledged) return;
    if (values.xacNhan.trim().toLowerCase() !== me.data.email.toLowerCase()) {
      setEmailError('Email xác nhận không khớp với email của tài khoản.');
      emailInput.current?.focus();
      return;
    }
    sending.current = true;
    mutation.mutate(values);
  };

  if (me.isLoading) return <div className="skeleton" role="status" aria-label="Đang tải tài khoản"><div className="sk sk-row" /></div>;
  if (me.error) return <ErrorState description={me.error.message} onRetry={me.refetch} />;
  if (!me.data) return null;

  return <>
    <div className="form-head">
      <div className="form-code"><span>Tài khoản</span><span>Dữ liệu cá nhân</span></div>
      <h1 id="page-title">Dữ liệu &amp; xóa tài khoản</h1>
      <p>Bạn quyết định điều gì xảy ra với dữ liệu của mình. Hãy đọc kỹ phạm vi xử lý trước khi tiếp tục.</p>
    </div>
    <div className={styles.layout}>
      <section className={styles.policy} aria-labelledby="policy-title">
        <header><h2 id="policy-title">Dữ liệu của bạn sẽ được xử lý thế nào?</h2><p>Một số nội dung đã chia sẻ và thông tin giao dịch được giữ lại theo chính sách dưới đây.</p></header>
        <ul className={styles.policyList}>{DELETION_POLICY.map(([title, description]) => <li key={title}><h3>{title}</h3><p>{description}</p></li>)}</ul>
        <Link href="/chinh-sach#quyen" className="btn btn-quiet">Đọc chính sách dữ liệu</Link>
      </section>
      <aside className={styles.danger} aria-labelledby="delete-title">
        <Icon name="trash" />
        <h2 id="delete-title">Xóa tài khoản</h2>
        <p>Khi xác nhận, bạn sẽ được đăng xuất khỏi mọi thiết bị và tài khoản ngừng truy cập ngay. Dữ liệu sẽ được xử lý xóa sau đó.</p>
        <div className={styles.account}><span>Tài khoản đang đăng nhập</span><strong>{me.data.tenHienThi}</strong><span>{me.data.email}</span></div>
        <p className="notice notice-danger">Yêu cầu không thể hủy. Dữ liệu đã xóa không thể khôi phục.</p>
        {me.data.vaiTro?.includes('ADMIN') && <p className="notice notice-warning">Không thể xóa quản trị viên cuối cùng. Hãy cấp quyền quản trị cho người khác trước nếu cần.</p>}
        <button ref={trigger} className="btn btn-danger" type="button" onClick={() => setStep(1)}>Xóa tài khoản của tôi</button>
        <p className={styles.hint}>Bạn sẽ đọc lại phạm vi xóa và xác nhận bằng email trước khi gửi yêu cầu.</p>
        <Link className="btn btn-quiet" href="/ca-nhan">Quay lại hồ sơ</Link>
      </aside>
    </div>
    <Modal isOpen={step > 0} onClose={close} title={step === 1 ? 'Trước khi xóa tài khoản' : 'Xác nhận xóa tài khoản'} loading={busy} className={styles.dialog}>
      <ol className={styles.steps} aria-label="Các bước xóa tài khoản"><li aria-current={step === 1 ? 'step' : undefined}>1. Đọc phạm vi xóa</li><li aria-current={step === 2 ? 'step' : undefined}>2. Xác nhận tài khoản</li></ol>
      {step === 1 ? <form className={styles.form} onSubmit={event => { event.preventDefault(); if (acknowledged) setStep(2); }}>
        <p className="notice notice-warning">Xác nhận ở bước cuối sẽ khóa đăng nhập ngay và đăng xuất mọi thiết bị.</p>
        <ul className={styles.summary}>{DELETION_POLICY.map(([title, description]) => <li key={title}><strong>{title}:</strong> {description}</li>)}</ul>
        <label className="choice"><input type="checkbox" name="acknowledged" required checked={acknowledged} onChange={event => setAcknowledged(event.target.checked)} /><span className="bubble box" aria-hidden="true" /><span>Tôi đã đọc phạm vi xử lý và hiểu yêu cầu không thể hủy.</span></label>
        <div className={styles.actions}><Button variant="secondary" onClick={close}>Giữ tài khoản</Button><Button type="submit" disabled={!acknowledged}>Tiếp tục xác nhận</Button></div>
      </form> : <form className={styles.form} onSubmit={submit} aria-busy={busy}>
        <p>Nhập lại email <strong>{me.data.email}</strong> và mật khẩu hiện tại để xác nhận đây là tài khoản bạn muốn xóa.</p>
        {mutation.error && !hasFieldErrors && <p ref={generalError} className="notice notice-danger" role="alert" tabIndex={-1}>{mutation.error.message}</p>}
        <Input ref={emailInput} id="deletion-email" name="xacNhan" label="Email tài khoản" type="email" required maxLength={255} autoComplete="off" autoCapitalize="none" spellCheck={false} value={values.xacNhan} onChange={update} error={emailError || fieldError('xacNhan')} disabled={busy} />
        <div className="field" data-invalid={fieldError('matKhau') ? '' : undefined}>
          <label className="field-label" htmlFor="deletion-password">Mật khẩu hiện tại</label>
          <div className="input-group"><input ref={passwordInput} id="deletion-password" className="input" name="matKhau" type={showPassword ? 'text' : 'password'} maxLength={100} autoComplete="current-password" value={values.matKhau} onChange={update} disabled={busy} aria-invalid={!!fieldError('matKhau')} aria-describedby={`deletion-password-hint${fieldError('matKhau') ? ' deletion-password-error' : ''}`} /><button type="button" className="input-action" disabled={busy} onClick={() => setShowPassword(current => !current)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={showPassword}><Icon name={showPassword ? 'eye-off' : 'eye'} /></button></div>
          <p id="deletion-password-hint" className={styles.hint}>Bắt buộc nếu tài khoản đã có mật khẩu. Nếu chỉ đăng nhập bằng Google và chưa đặt mật khẩu, hãy để trống.</p>
          {fieldError('matKhau') && <p className="field-error" role="alert" id="deletion-password-error">{fieldError('matKhau')}</p>}
        </div>
        <p className="notice notice-danger">Sau khi gửi, bạn không thể đăng nhập để lấy lại dữ liệu.</p>
        <div className={styles.actions}><Button variant="secondary" disabled={busy} onClick={() => { setValues({ xacNhan: '', matKhau: '' }); setShowPassword(false); setEmailError(''); mutation.reset(); setStep(1); }}>Quay lại</Button><Button type="submit" variant="danger-solid" loading={busy}>{busy ? 'Đang gửi yêu cầu…' : 'Xác nhận xóa tài khoản'}</Button></div>
      </form>}
    </Modal>
  </>;
}
