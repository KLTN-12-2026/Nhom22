import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const asModule = source => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const apiUrl = asModule(await readFile(new URL('../src/lib/api-client.js', import.meta.url), 'utf8'));
const source = (await readFile(new URL('../src/lib/account-deletion.js', import.meta.url), 'utf8')).replace("'@/lib/api-client'", `'${apiUrl}'`);
const { requestAccountDeletion, finishAccountDeletion, parseDeletionReceipt, DELETION_RECEIPT_KEY, DELETION_RESULT_PATH } = await import(asModule(source));
const { resetCsrf, apiFetch } = await import(apiUrl);
const previousFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = previousFetch; resetCsrf(); });
const receipt = { id: '31', phamVi: 'TAI_KHOAN', trangThai: 'CHO_XU_LY', yeuCauAt: '2026-11-27T09:00:00Z' };

test('deletion uses the authenticated CSRF transport and preserves the exact password', async () => {
  const calls = [];
  globalThis.fetch = async (path, options) => {
    calls.push(path);
    assert.equal(options.credentials, 'include');
    if (path.endsWith('/csrf')) return Response.json({ headerName: 'X-CSRF', token: 'csrf-1' });
    assert.equal(path, '/api/v1/me/deletion-requests');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.get('X-CSRF'), 'csrf-1');
    assert.deepEqual(JSON.parse(options.body), { xacNhan: 'an@example.test', matKhau: ' password with spaces ' });
    return Response.json(receipt, { status: 202 });
  };
  assert.deepEqual(await requestAccountDeletion({ xacNhan: ' an@example.test ', matKhau: ' password with spaces ' }), receipt);
  assert.deepEqual(calls, ['/api/v1/auth/csrf', '/api/v1/me/deletion-requests']);
});

test('Google accounts can send an empty password as null', async () => {
  globalThis.fetch = async (path, options) => {
    if (path.endsWith('/csrf')) return Response.json({ headerName: 'X-CSRF', token: 't' });
    assert.equal(JSON.parse(options.body).matKhau, null);
    return Response.json(receipt, { status: 202 });
  };
  await requestAccountDeletion({ xacNhan: 'google@example.test', matKhau: '' });
});

test('validation, last-admin and network errors are preserved without replaying deletion', async () => {
  for (const status of [400, 422, 503, 0]) {
    resetCsrf();
    let requests = 0;
    globalThis.fetch = async path => {
      if (path.endsWith('/csrf')) return Response.json({ headerName: 'X-CSRF', token: 't' });
      requests++;
      if (!status) throw new TypeError('connection interrupted');
      return Response.json({ code: status === 422 ? 'BUSINESS_RULE' : 'VALIDATION_FAILED', message: 'Không thể xóa', fieldErrors: status === 400 ? [{ field: 'matKhau', message: 'Mật khẩu không đúng' }] : [] }, { status });
    };
    await assert.rejects(requestAccountDeletion({ xacNhan: 'an@example.test', matKhau: 'wrong' }), error => error.status === status && (status !== 400 || error.fieldErrors[0].field === 'matKhau'));
    assert.equal(requests, 1);
  }
});

test('success saves only receipt fields and cancels private queries before full document navigation', async () => {
  const events = [];
  const storage = { setItem(key, raw) { events.push('save'); assert.equal(key, DELETION_RECEIPT_KEY); assert.deepEqual(JSON.parse(raw), receipt); } };
  const client = { async cancelQueries() { events.push('cancel'); }, clear() { assert.fail('Do not reawaken the auth guard before document navigation'); } };
  await finishAccountDeletion({ ...receipt, email: 'private@example.test', matKhau: 'never-store-this' }, client, storage, path => { events.push('navigate'); assert.equal(path, DELETION_RESULT_PATH); });
  assert.deepEqual(events, ['save', 'cancel', 'navigate']);
});

test('blocked browser storage never prevents signed-out navigation', async () => {
  let navigated = false;
  const storage = { setItem() { throw new Error('Storage disabled'); } };
  await finishAccountDeletion(receipt, { async cancelQueries() {}, clear() {} }, storage, () => { navigated = true; });
  assert.equal(navigated, true);
});

test('deletion clears the CSRF token belonging to the revoked session', async () => {
  let tokens = 0;
  globalThis.fetch = async path => path.endsWith('/csrf') ? Response.json({ headerName: 'X-CSRF', token: `token-${++tokens}` }) : Response.json(receipt, { status: 202 });
  await requestAccountDeletion({ xacNhan: 'an@example.test', matKhau: 'p' });
  await finishAccountDeletion(receipt, { async cancelQueries() {}, clear() {} }, null, () => {});
  await apiFetch('/api/v1/auth/login', { method: 'POST', body: '{}' });
  assert.equal(tokens, 2);
});

test('receipt reader rejects missing, malformed or unrelated stored data', () => {
  assert.deepEqual(parseDeletionReceipt(JSON.stringify(receipt)), receipt);
  for (const raw of [null, '', '{}', 'not-json', 'null', JSON.stringify({ ...receipt, phamVi: 'OTHER' }), JSON.stringify({ ...receipt, yeuCauAt: 'invalid' }), JSON.stringify({ ...receipt, trangThai: 'UNKNOWN' })]) {
    assert.equal(parseDeletionReceipt(raw), null);
  }
});
