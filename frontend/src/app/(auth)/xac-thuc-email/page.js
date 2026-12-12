'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { readPendingEmail, writePendingEmail } from '@/lib/pending-email';
import Link from 'next/link';
import { Icon } from '@/components/ui';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useCooldown } from '@/hooks/useCooldown';
import { apiFetch } from '@/lib/api-client';

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const [token] = useState(() => searchParams.get('token'));
  const [email, setEmail] = useState(() => searchParams.get('email') || readPendingEmail());

  useEffect(() => {
    if (!window.location.search) return;
    if (email) writePendingEmail(email);
    window.history.replaceState(null, '', window.location.pathname);
  }, [email]);

  const verify = useQuery({
    queryKey: ['verify-email', token],
    queryFn: () => apiFetch('/api/v1/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
    enabled: !!token, retry: false, staleTime: Infinity,
    refetchOnMount: false, refetchOnWindowFocus: false, refetchOnReconnect: false
  });
  const view = !token ? 'wait' : verify.isPending ? 'loading' : verify.error ? 'bad' : 'ok';

  const resendMutation = useMutation({
    mutationFn: (e) => apiFetch('/api/v1/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email: e }) })
  });

  const cooldown = useCooldown(resendMutation.error);
  const handleResend = (e) => {
    e.preventDefault();
    if (!email || resendMutation.isPending || cooldown > 0) return;
    resendMutation.mutate(email);
  };

  return (
    <>
      {view === 'loading' && (
        <div style={{ textAlign: 'center', padding: 'var(--sp-6) 0' }}>
          <div style={{ margin: '0 auto var(--sp-4)', width: '64px', height: '64px', border: '2px solid var(--border)', borderRadius: '50%', borderTopColor: 'var(--primary-strong)', animation: 'spin 1s linear infinite' }} />
          <h1>Đang xác thực email…</h1>
          <p style={{ color: 'var(--ink-2)' }}>Vui lòng chờ vài giây.</p>
        </div>
      )}

      {view === 'ok' && (
        <div style={{ textAlign: 'center', padding: 'var(--sp-6) 0' }}>
          <div style={{ margin: '0 auto var(--sp-4)', width: '64px', height: '64px', border: '2px solid var(--success)', background: 'var(--success-bg)', color: 'var(--success-text)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px' }}>✓</div>
          <h1>Email đã được xác thực</h1>
          <p style={{ color: 'var(--ink-2)', marginBottom: 'var(--sp-6)' }}>Tài khoản của bạn đã sẵn sàng. Đăng nhập để bắt đầu.</p>
          <Link href={`/dang-nhap${email ? `?email=${encodeURIComponent(email)}` : ''}`} className="btn btn-primary btn-lg btn-block">
            Đăng nhập
          </Link>
        </div>
      )}

      {(view === 'bad' || view === 'wait') && (
        <>
          <div className="auth-title">
            {view === 'bad' ? (
              <>
                <h1>Liên kết không hợp lệ</h1>
                {verify.error?.plainMessage && <p className="notice notice-danger" role="alert">{verify.error.plainMessage}</p>}
                {verify.error?.traceId && <details className="small muted"><summary>Chi tiết cho hỗ trợ</summary>Mã lỗi: {verify.error.traceId}</details>}
                <p>Liên kết có thể đã hết hạn hoặc bị lỗi. Nhập email để nhận liên kết mới.</p>
              </>
            ) : (
              <>
                <h1>Xác thực email</h1>
                <p>Mở thư chúng tôi gửi và bấm liên kết xác thực. Nếu không nhận được thư, gửi lại bên dưới.</p>
              </>
            )}
          </div>

          <form onSubmit={handleResend}>
            <div className="field">
              <label className="field-label" htmlFor="email">Email đã đăng ký</label>
              <input
                className="input"
                id="email"
                name="email" maxLength={255}
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                placeholder="ten@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="field-error"></p>
            </div>

            {resendMutation.error && <p className="notice notice-error" role="alert">{resendMutation.error.message}</p>}
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={resendMutation.isPending || cooldown > 0}>
              {cooldown > 0 ? `Thử lại sau ${cooldown} giây` : resendMutation.isPending ? 'Đang gửi...' : 'Gửi lại thư xác thực'}
            </button>

            {resendMutation.isSuccess && (
              <p className="notice notice-success" style={{ marginTop: 'var(--sp-4)' }}>
                <Icon name="check" />
                <span>Nếu email này đã đăng ký và chưa xác thực, thư mới sẽ tới trong vài phút.</span>
              </p>
            )}
          </form>
          <p className="auth-foot">
            <Link className="touch-link" href="/dang-nhap">Quay lại đăng nhập</Link>
          </p>
        </>
      )}
    </>
  );
}
