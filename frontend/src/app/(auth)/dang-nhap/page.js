'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { safeNext } from '@/lib/content-contract.mjs';
import { useCooldown } from '@/hooks/useCooldown';
import { FieldError } from '@/components/ui/FieldError';
import { fieldA11y, firstInvalidMessage } from '@/lib/form-validity';
import { writeSessionHint } from '@/lib/session-hint';
import { writePendingEmail } from '@/lib/pending-email';
import { apiFetch } from '@/lib/api-client';
import { Icon } from '@/components/ui';
import { useState } from 'react';

const GOOGLE_ERRORS = {
  OAUTH_LINK_REQUIRED: 'Email này đã có tài khoản. Đăng nhập bằng mật khẩu để liên kết Google, lần sau bạn có thể dùng Google.',
  EMAIL_NOT_VERIFIED: 'Email Google này chưa được xác minh. Hãy dùng tài khoản Google khác hoặc đăng ký bằng email.',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa. Liên hệ quản trị viên để được hỗ trợ.',
  GOOGLE_THAT_BAI: 'Không đăng nhập được bằng Google. Vui lòng thử lại.',
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const nextParam = searchParams.get('next');
  const loggedOutParam = searchParams.get('loggedOut');

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: (credentials) => apiFetch('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),
    onSuccess: (user) => {
      queryClient.clear();
      queryClient.setQueryData(['me'], user);
      if (!nextParam && user.vaiTro?.includes('ADMIN')) {
        router.push('/chon-khu-vuc');
        return;
      }
      const destination = safeNext(nextParam);
      const dest =!user.daHoanTatKhoiDau ? `/bat-dau?next=${encodeURIComponent(destination)}` : destination;
      router.push(dest);
    },
    onError: (err) => {
      setErrorMsg(err.message);
    }
  });

  const cooldown = useCooldown(loginMutation.error);
  const googleError = searchParams.get('loi');
  const pendingDeletion = googleError === 'ACCOUNT_LOCKED' && searchParams.get('trangThai') === 'DANG_XOA';
  const oauthMessage = pendingDeletion
    ? 'Tài khoản đang chờ xóa theo yêu cầu của bạn. Liên hệ quản trị viên nếu muốn hủy yêu cầu.'
    : googleError ? GOOGLE_ERRORS[googleError] || GOOGLE_ERRORS.GOOGLE_THAT_BAI : '';

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginMutation.isPending || cooldown > 0) return;
    const invalid = firstInvalidMessage(e.currentTarget);
    if (invalid) { setErrorMsg(invalid.message); invalid.element.focus(); return; }
    setErrorMsg('');
    loginMutation.mutate({
      email,
      password,
    });
  };

  return (
    <>
      <div className="auth-title">
        <h1>Đăng nhập</h1>
        <p>Tiếp tục học từ chỗ bạn dừng lại.</p>
      </div>

      {loggedOutParam && (
        <p className="notice notice-success">
          <Icon name="check" />
          <span>Bạn đã đăng xuất. Phiên đăng nhập trên thiết bị này đã kết thúc.</span>
        </p>
      )}

      {nextParam && (
        <p className="notice">
          <Icon name="info" />
          <span>Đăng nhập để mở trang bạn vừa chọn.</span>
        </p>
      )}

      <button type="button" className="btn btn-secondary btn-lg btn-block" onClick={() => { writeSessionHint(null); window.location.assign(`/api/v1/auth/google/start?next=${encodeURIComponent(safeNext(nextParam, '/chon-khu-vuc'))}`); }}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.6 9.5 24 9.5Z" />
          <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 2.9-2.2 5.4-4.7 7.1l7.6 5.9c4.4-4.1 6.9-10.1 6.9-17.5Z" />
          <path fill="#FBBC05" d="M10.4 28.7A14.6 14.6 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1Z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8L32.3 36.3c-2.1 1.4-4.9 2.3-8.3 2.3-6.4 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48Z" />
        </svg>
        Đăng nhập với Google
      </button>

      <p className="or-divider">hoặc dùng email</p>

      {oauthMessage && <p className={`notice ${googleError === 'ACCOUNT_LOCKED' ? 'notice-error' : 'notice-warning'}`} role="alert">{oauthMessage}</p>}
      {googleError === 'EMAIL_NOT_VERIFIED' && <Link className="btn btn-quiet" href="/dang-ky">Đăng ký bằng email</Link>}
      {googleError === 'OAUTH_LINK_REQUIRED' && loginMutation.error?.code === 'EMAIL_NOT_VERIFIED' && <p className="notice notice-warning" role="alert">Hãy xác thực email trước, rồi đăng nhập để liên kết Google.</p>}
      {loginMutation.error?.code === 'EMAIL_NOT_VERIFIED' && <Link className="btn btn-secondary" href="/xac-thuc-email" onClick={() => writePendingEmail(email)}>Gửi lại thư xác thực</Link>}
      {errorMsg && <p className="notice notice-error" role="alert">{errorMsg}</p>}
      {loginMutation.error?.status === 429 && <p className="notice notice-warning" role="status">Nếu bạn không phải người nhập sai nhiều lần, hãy <Link href="/quen-mat-khau">đặt lại mật khẩu</Link> để mở khóa ngay.</p>}
      <form id="form" noValidate onSubmit={handleLogin}>
        <div className="field">
          <label className="field-label" htmlFor="email">Email</label>
          <input
            className="input"
            id="email"
            name="email" maxLength={255}
            type="email"
            autoComplete="username"
            inputMode="email"
            required
            placeholder="ten@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            {...fieldA11y(loginMutation.error, 'email')}
          />
          <FieldError error={loginMutation.error} field="email" />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="password">
            <span>Mật khẩu</span>
            <Link href="/quen-mat-khau" className="small touch-link" style={{ fontWeight: 550 }}>Quên mật khẩu?</Link>
          </label>
          <div className="input-group">
            <input
              className="input"
              id="password" aria-label="Mật khẩu"
              name="password" maxLength={72}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              autoFocus={googleError === 'OAUTH_LINK_REQUIRED'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              {...fieldA11y(loginMutation.error, 'password')}
            />
            <button
              type="button"
              className="input-action"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
            >
              <Icon name={showPassword ? "eye-off" : "eye"} />
            </button>
          </div>
          <FieldError error={loginMutation.error} field="password" />
        </div>


        <p className="field-hint">Phiên đăng nhập được giữ trên thiết bị này cho đến khi bạn đăng xuất hoặc phiên hết hạn.</p>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loginMutation.isPending || cooldown > 0}>
          {cooldown > 0 ? `Thử lại sau ${cooldown} giây` : loginMutation.isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className="auth-foot" style={{ marginTop: 0 }}>
        Chưa có tài khoản? <Link className="touch-link" href="/dang-ky">Tạo tài khoản</Link>
      </p>
    </>
  );
}
