import { writeSessionHint } from '@/lib/session-hint';

function sentence(message, followed) {
  const text = message?.trim();
  return followed && text && !/[.!?…:]$/.test(text) ? `${text}.` : text;
}

export class ApiError extends Error {
  constructor(status, data = {}, retryAfter) {
    const fields = Array.isArray(data.fieldErrors) ? data.fieldErrors.map(e => e.message).join('; ') : '';
    super([sentence(data.message, Boolean(fields || data.requestId || data.traceId)) || (!fields && 'Không thể kết nối. Vui lòng thử lại.'), fields, (data.requestId || data.traceId) && `Mã lỗi: ${data.requestId || data.traceId}`].filter(Boolean).join(' '));
    this.plainMessage = data.message?.trim() || fields || this.message;
    this.status = status;
    this.code = data.code;
    this.data = data;
    this.fieldErrors = data.fieldErrors || [];
    this.traceId = data.requestId || data.traceId;
    this.retryAfter = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined;
  }
}
let csrfPromise;
export function resetCsrf() { csrfPromise = undefined; }
async function csrf() {
  if (!csrfPromise) {
    csrfPromise = fetch('/api/v1/auth/csrf', { credentials: 'include', cache: 'no-store' })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new ApiError(res.status, data);
        return data;
      }).catch(error => { resetCsrf(); throw error; });
  }
  return csrfPromise;
}
function mascotFeedback(state) { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('vocab:mascot', { detail: { state } })); }
export const REQUEST_TIMEOUT_MS = 45000;
export const UPLOAD_TIMEOUT_MS = 120000;
async function fetchWithTimeout(path, options) {
  const { timeoutMs, signal, ...rest } = options;
  const limit = timeoutMs ?? (rest.body instanceof FormData ? UPLOAD_TIMEOUT_MS : REQUEST_TIMEOUT_MS);
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, limit);
  const forward = () => controller.abort();
  if (signal) { if (signal.aborted) controller.abort(); else signal.addEventListener('abort', forward, { once: true }); }
  try {
    return await fetch(path, { ...rest, signal: controller.signal });
  } catch (error) {
    if (timedOut) throw new ApiError(0, { code: 'TIMEOUT', message: 'Máy chủ phản hồi quá lâu. Kiểm tra mạng rồi thử lại; dữ liệu bạn đã nhập vẫn được giữ.' });
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', forward);
  }
}
export async function apiFetch(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const writing = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  if (writing) mascotFeedback('start');
  try {
    const headers = new Headers(options.headers);
    if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    let res;
    for (let attempt = 0; ; attempt++) {
      try {
        if (writing) {
          const token = await csrf();
          headers.set(token.headerName, token.token);
        }
        res = await fetchWithTimeout(path, { ...options, method, credentials: 'include', headers });
      } catch (error) { if (error instanceof ApiError) throw error; throw new ApiError(0); }
      if (res.ok) break;
      const data = await res.json().catch(() => ({}));
      if (res.status === 403) resetCsrf();
      if (writing && attempt === 0 && res.status === 403 && data.code === 'CSRF_INVALID') continue;
      if (data.details?.quyenLoi && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('vocab:upgrade', { detail: { status: res.status, data } }));
      throw new ApiError(res.status, data, Number.parseInt(res.headers.get('Retry-After'), 10));
    }
    if (['/api/v1/auth/login', '/api/v1/auth/logout'].includes(path)) {
      resetCsrf();
      writeSessionHint(path.endsWith('/login') ? 'yes' : 'no');
    }
    if (res.status === 204) return null;
    if (options.responseType === 'blob') return res.blob();
    const body = await res.text();
    return body ? JSON.parse(body) : null;
  }
  finally { if (writing) mascotFeedback('end'); }
}
export function applyServerErrors(setError, errors) {
  const fields = Array.isArray(errors) ? errors : Object.entries(errors || {}).map(([field, message]) => ({ field, message }));
  fields.forEach(({ field, message }) => setError(field, { type: 'server', message }));
}
export async function logout(queryClient) {
  try {
    const { currentSubscription } = await import('@/lib/web-push.mjs');
    const subscription = await currentSubscription();
    if (subscription) {
      await apiFetch('/api/v1/me/push-subscription/remove', { method: 'POST', body: JSON.stringify({ endpoint: subscription.endpoint }), timeoutMs: 5000 });
      await subscription.unsubscribe();
    }
  } catch {}
  await apiFetch('/api/v1/auth/logout', { method: 'POST' });
  queryClient.clear();
  window.location.assign('/dang-nhap?loggedOut=1');
}
