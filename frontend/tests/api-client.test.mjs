import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const sessionUrl = `data:text/javascript;base64,${Buffer.from(await readFile(new URL('../src/lib/session-hint.js', import.meta.url), 'utf8')).toString('base64')}`;
const source = (await readFile(new URL('../src/lib/api-client.js', import.meta.url), 'utf8')).replace("'@/lib/session-hint'", JSON.stringify(sessionUrl))
  .replace("'./api-error-messages.mjs'", JSON.stringify(new URL('../src/lib/api-error-messages.mjs', import.meta.url).href));
const { apiFetch, resetCsrf, applyServerErrors, ApiError } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
const originalFetch = globalThis.fetch;
test('Excel download returns bytes with cookies instead of parsing JSON', async () => {
  globalThis.fetch = async (path, options) => {
    assert.equal(options.credentials, 'include');
    return new Response('PK-bytes', { headers: { 'Content-Type': 'application/octet-stream' } });
  };
  const blob = await apiFetch('/api/v1/decks/1/export', { responseType: 'blob' });
  assert.equal(blob.type, 'application/octet-stream');
  assert.equal(await blob.text(), 'PK-bytes');
});
afterEach(() => { globalThis.fetch = originalFetch; resetCsrf(); });
test('external destinations are rejected before fetching a token', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; };
  for (const path of ['https://example.org/api/v1/me', '//example.org', '/\\example.org']) {
    await assert.rejects(apiFetch(path, { method: 'POST' }), TypeError);
  }
  assert.equal(calls, 0);
});
test('ordinary permission denials preserve the shared token', async () => {
  let tokens = 0;
  globalThis.fetch = async path => path.endsWith('/csrf')
    ? Response.json({ headerName: 'X-CSRF', token: String(++tokens) })
    : Response.json({ code: 'FORBIDDEN' }, { status: 403 });
  for (let i = 0; i < 2; i++) await assert.rejects(apiFetch('/api/v1/me', { method: 'PATCH' }), ApiError);
  assert.equal(tokens, 1);
});
test('writes acquire one CSRF token, include cookies and preserve custom headers', async () => {
  const calls = [];
  globalThis.fetch = async (path, options) => {
    calls.push({ path, options });
    return path.endsWith('/csrf') ? Response.json({ headerName: 'X-XSRF-TOKEN', token: 'token-1' }) : new Response(null, { status: 204 });
  };
  await Promise.all([apiFetch('/api/v1/decks/1/favorite', { method: 'PUT', headers: { 'X-Test': 'kept' } }), apiFetch('/api/v1/me', { method: 'PATCH', body: JSON.stringify({ tenHienThi: 'An' }) })]);
  assert.equal(calls.filter(c => c.path.endsWith('/csrf')).length, 1);
  assert.ok(calls.every(({ options }) => options.mode === 'same-origin' && options.redirect === 'error'));
  const favorite = calls.find(c => c.path.endsWith('/favorite'));
  assert.equal(favorite.options.headers.get('X-Test'), 'kept');
  assert.equal(favorite.options.headers.get('X-XSRF-TOKEN'), 'token-1');
  assert.equal(favorite.options.credentials, 'include');
});
test('login rotates CSRF before the next authenticated write', async () => {
  let tokens = 0;
  globalThis.fetch = async path => path.endsWith('/csrf') ? Response.json({ headerName: 'X-CSRF', token: `token-${++tokens}` }) : Response.json({ id: '1' });
  await apiFetch('/api/v1/auth/login', { method: 'POST', body: '{}' });
  await apiFetch('/api/v1/decks', { method: 'POST', body: '{}' });
  assert.equal(tokens, 2);
});
test('empty 200/204 replies do not cause JSON parsing failures', async () => {
  globalThis.fetch = async () => new Response(null, { status: 200 });
  assert.equal(await apiFetch('/api/v1/me/avatar'), null);
});
test('validation and conflict errors retain traceId and field errors without replaying writes', async () => {
  let writes = 0;
  globalThis.fetch = async path => path.endsWith('/csrf') ? Response.json({ headerName: 'X-CSRF', token: 't' }) : (writes++, Response.json({ message: 'Dữ liệu chưa hợp lệ', traceId: 'trace-1', fieldErrors: [{ field: 'version', message: 'Tải lại phiên bản' }] }, { status: 409 }));
  await assert.rejects(apiFetch('/api/v1/decks/1', { method: 'PATCH', body: '{}' }), error => error instanceof ApiError && error.status === 409 && error.traceId === 'trace-1' && error.message.includes('Tải lại phiên bản'));
  assert.equal(writes, 1);
  const errors = [];
  applyServerErrors((...args) => errors.push(args), [{ field: 'ten', message: 'Nhập tên' }]);
  assert.equal(errors[0][0], 'ten');
  assert.equal(errors[0][1].message, 'Nhập tên');
});
test('expired CSRF token is refreshed and the write is retried once', async () => {
  let tokens = 0;
  const sent = [];
  globalThis.fetch = async (path, options) => {
    if (path.endsWith('/csrf')) return Response.json({ headerName: 'X-XSRF-TOKEN', token: `token-${++tokens}` });
    sent.push(options.headers.get('X-XSRF-TOKEN'));
    return sent.length === 1 ? Response.json({ code: 'CSRF_INVALID', message: 'Phiên bảo mật đã hết hạn' }, { status: 403 }) : Response.json({ id: '9' });
  };
  assert.equal((await apiFetch('/api/v1/decks', { method: 'POST', body: '{}' })).id, '9');
  assert.deepEqual(sent, ['token-1', 'token-2']);
});
test('CSRF retry happens only once and plain 403 is never replayed', async () => {
  let writes = 0;
  globalThis.fetch = async path => path.endsWith('/csrf') ? Response.json({ headerName: 'X-CSRF', token: 't' }) : (writes++, Response.json({ code: writes > 2 ? 'FORBIDDEN' : 'CSRF_INVALID' }, { status: 403 }));
  await assert.rejects(apiFetch('/api/v1/decks', { method: 'POST', body: '{}' }), error => error.status === 403 && error.code === 'CSRF_INVALID');
  assert.equal(writes, 2);
  writes = 2;
  await assert.rejects(apiFetch('/api/v1/decks', { method: 'POST', body: '{}' }), error => error.code === 'FORBIDDEN');
  assert.equal(writes, 3);
});
test('network failures produce a user-facing API error', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(apiFetch('/api/v1/me'), error => error instanceof ApiError && error.status === 0);
});
test('CSRF network failures are normalized and do not send the mutation', async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new TypeError('Failed to fetch'); };
  await assert.rejects(apiFetch('/api/v1/me', { method: 'PATCH', body: '{}' }), error => error instanceof ApiError && error.status === 0);
  assert.equal(calls, 1);
});


test('mascot pending state pairs start and end for confirmed writes', async () => {
  const previousWindow = globalThis.window;
  const events = [];
  globalThis.window = { dispatchEvent: event => events.push(event.detail.state) };
  globalThis.fetch = async path => path.endsWith('/csrf')
    ? Response.json({ headerName: 'X-CSRF', token: 'test-token' })
    : Response.json({ id: 'confirmed-card' });
  try {
    const result = await apiFetch('/api/v1/decks/1/cards', { method: 'POST', body: '{}' });
    assert.equal(result.id, 'confirmed-card');
    assert.deepEqual(events, ['start', 'end']);
  } finally {
    if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow;
  }
});

test('failed writes release mascot pending state', async () => {
  const previousWindow = globalThis.window;
  const events = [];
  globalThis.window = { dispatchEvent: event => events.push(event.detail.state) };
  globalThis.fetch = async path => path.endsWith('/csrf')
    ? Response.json({ headerName: 'X-CSRF', token: 'test-token' })
    : Response.json({ code: 'VERSION_CONFLICT', message: 'Conflict' }, { status: 409 });
  try {
    await assert.rejects(apiFetch('/api/v1/cards/1', { method: 'PATCH', body: '{}' }), error => error.status === 409);
    assert.deepEqual(events, ['start', 'end']);
  } finally {
    if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow;
  }
});
test('slow requests time out with a TIMEOUT error instead of hanging', async () => {
  globalThis.fetch = (path, options) => new Promise((resolve, reject) => {
    options.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
  });
  await assert.rejects(apiFetch('/api/v1/me', { timeoutMs: 20 }), error => error instanceof ApiError && error.status === 0 && error.code === 'TIMEOUT');
});
test('network failures become status 0 errors', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(apiFetch('/api/v1/me'), error => error instanceof ApiError && error.status === 0 && error.code === undefined);
});
test('error message ends its sentence before the error code', () => {
  assert.equal(new ApiError(400, { message: 'Liên kết đã hết hạn', traceId: 't1' }).message, 'Liên kết đã hết hạn. Mã lỗi: t1');
  assert.equal(new ApiError(400, { message: 'Hết hạn.', traceId: 't2' }).message, 'Hết hạn. Mã lỗi: t2');
  assert.equal(new ApiError(400, { message: 'Hết hạn' }).message, 'Hết hạn');
});
