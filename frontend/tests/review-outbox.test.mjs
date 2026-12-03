import test from 'node:test';
import assert from 'node:assert/strict';
import { hideQueued, keepForRetry, mergeReview, readOutbox, writeOutbox } from '../src/lib/review-outbox.mjs';

const memory = () => {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k) };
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
