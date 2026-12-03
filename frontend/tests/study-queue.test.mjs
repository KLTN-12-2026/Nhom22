import test from 'node:test';
import assert from 'node:assert/strict';
import { nextOpenAt, pickStudyItem } from '../src/lib/study-queue.mjs';

const now = Date.parse('2026-12-03T10:00:00Z');
const at = minutes => new Date(now + minutes * 60000).toISOString();
const card = (theId, trangThai, minutes) => ({ theId, tienDo: { trangThai, hanOnAt: minutes === null ? null : at(minutes) } });

test('due cards come first in queue order', () => {
  const pending = [card(1, 'DANG_HOC', 5), card(2, 'MOI', null), card(3, 'DANG_HOC', -1)];
  assert.equal(pickStudyItem(pending, now, at(10)).theId, 2);
});

test('serves the openable card that has waited longest in the queue', () => {
  const pending = [{ ...card(1, 'DANG_HOC', 5), thuTu: 7 }, { ...card(2, 'HOC_LAI', 8), thuTu: 6 }];
  assert.equal(pickStudyItem(pending, now, at(20)).theId, 2);
});

test('does not pull early cards after the session time is up', () => {
  assert.equal(pickStudyItem([card(1, 'DANG_HOC', 5)], now, at(0)), null);
});

test('waits when every step card was just answered', () => {
  const pending = [card(1, 'DANG_HOC', 10), card(2, 'DANG_HOC', 9.5)];
  assert.equal(pickStudyItem(pending, now, at(20)), null);
  assert.equal(nextOpenAt(pending, now, at(20)), now + 31000);
  assert.equal(pickStudyItem(pending, now + 31000, at(20)).theId, 2);
});

test('does not wait past the end of the session', () => {
  assert.equal(nextOpenAt([card(1, 'DANG_HOC', 10)], now, at(0.5)), null);
});

test('returns nothing for an empty queue', () => {
  assert.equal(pickStudyItem([], now, at(10)), null);
});
