import assert from 'node:assert/strict';
import test from 'node:test';
import { newWordWarning } from '../src/lib/level.mjs';
import { isLeech } from '../src/lib/study-queue.mjs';
import { retryJob } from '../src/lib/admin-ops.mjs';

test('new word warning appears only when the review load passes the daily goal', () => {
  assert.equal(newWordWarning(5, 5), '');
  assert.equal(newWordWarning(10, 30), '');
  assert.match(newWordWarning(10, 10), /21 phút/);
});

test('a card forgotten eight times is flagged as hard to keep', () => {
  assert.equal(isLeech({ tienDo: { soLanQuen: 7 } }), false);
  assert.equal(isLeech({ tienDo: { soLanQuen: 8 } }), true);
  assert.equal(isLeech({}), false);
});

test('retrying a job needs a reason before calling the API', async () => {
  const calls = [];
  const fetcher = (path, options) => { calls.push([path, options.body]); return Promise.resolve(); };
  assert.throws(() => retryJob(fetcher, 3, 'ngắn'), /10 đến 500/);
  await retryJob(fetcher, 3, '  Đã khôi phục cơ sở dữ liệu ');
  assert.deepEqual(calls, [['/api/v1/admin/jobs/3/retry', '{"lyDo":"Đã khôi phục cơ sở dữ liệu"}']]);
});
