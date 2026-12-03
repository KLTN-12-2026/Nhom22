import test from 'node:test';
import assert from 'node:assert/strict';
import { hideQueued, keepForRetry, mergeReview, pendingSessions, readOutbox, sendOutbox, writeOutbox } from '../src/lib/review-outbox.mjs';

const memory = () => {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k), key: i => [...data.keys()][i] ?? null, get length() { return data.size; } };
};
const entry = theId => ({ rate: 'NHO', body: { clientEventId: `e${theId}`, theId } });

test('outbox keeps the order and reads the old single entry format', () => {
  const storage = memory();
  writeOutbox('1', [entry('5'), entry('6')], storage);
  assert.deepEqual(readOutbox('1', storage).map(item => item.body.theId), ['5', '6']);
  storage.setItem('vl-pending-review-2', JSON.stringify(entry('7')));
  assert.equal(readOutbox('2', storage).length, 1);
  writeOutbox('1', [], storage);
  assert.deepEqual(readOutbox('1', storage), []);
  storage.setItem('vl-pending-review-3', '{broken');
  assert.deepEqual(readOutbox('3', storage), []);
});

test('cards waiting to be sent are not asked again', () => {
  const queue = [{ theId: '5', trangThai: 'CHUA_TRA_LOI' }, { theId: '6', trangThai: 'CHUA_TRA_LOI' }];
  assert.deepEqual(hideQueued(queue, [entry('5')]).map(item => item.trangThai), ['CHO_GUI', 'CHUA_TRA_LOI']);
});

test('a synced lapse comes back at the end of the session once', () => {
  const queue = [{ theId: '5', thuTu: 1, trangThai: 'CHUA_TRA_LOI', the: { tu: 'a' } }, { theId: '6', thuTu: 2, trangThai: 'CHUA_TRA_LOI' }];
  const next = mergeReview(queue, '5', { laiTrongPhien: true, tienDo: { version: 1 } });
  assert.equal(next.length, 3);
  assert.equal(next[0].trangThai, 'DA_TRA_LOI');
  assert.deepEqual([next[2].theId, next[2].thuTu, next[2].tienDo.version, next[2].the.tu], ['5', 3, 1, 'a']);
  assert.equal(mergeReview(next.slice(0, 2), '5', {}).length, 2);
});

test('only temporary failures stay in the outbox', () => {
  assert.deepEqual([0, 401, 429, 503].map(keepForRetry), [true, true, true, true]);
  assert.deepEqual([400, 404, 409, 422].map(keepForRetry), [false, false, false, false]);
});

test('leftover results are sent from any page, only for their owner, and rejections are counted', async () => {
  const storage = memory();
  writeOutbox('8', [{ ...entry('1'), userId: 'a' }, { ...entry('2'), userId: 'a' }, { ...entry('3'), userId: 'a' }], storage);
  assert.deepEqual(pendingSessions('b', storage), []);
  assert.deepEqual(pendingSessions('a', storage), ['8']);
  const sent = [];
  const failures = { 2: 409, 3: 401 };
  const result = await sendOutbox('8', { userId: 'a', storage, send: async (_, body) => {
    sent.push(body.theId);
    if (failures[body.theId]) throw Object.assign(new Error(), { status: failures[body.theId] });
  } });
  assert.deepEqual(sent, ['1', '2', '3']);
  assert.deepEqual(result, { rejected: 1, waiting: 1 });
});

test('a result that keeps failing on the server stops blocking the ones behind it', async () => {
  const storage = memory();
  writeOutbox('7', [{ ...entry('1'), userId: '1', tries: 29 }, { ...entry('2'), userId: '1' }], storage);
  const sent = [];
  const result = await sendOutbox('7', { userId: '1', storage, send: async (id, body) => { if (body.theId === '1') throw Object.assign(new Error('boom'), { status: 500 }); sent.push(body.theId); return {}; } });
  assert.deepEqual([result.rejected, result.waiting, sent], [1, 0, ['2']]);
});
