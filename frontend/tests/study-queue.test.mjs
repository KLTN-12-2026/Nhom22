import test from 'node:test';
import assert from 'node:assert/strict';
import { pickStudyItem } from '../src/lib/study-queue.mjs';

const now = Date.parse('2026-12-03T10:00:00Z');
const at = minutes => new Date(now + minutes * 60000).toISOString();
const card = (theId, trangThai, minutes) => ({ theId, tienDo: { trangThai, hanOnAt: minutes === null ? null : at(minutes) } });

test('due cards come first in queue order', () => {
  const pending = [card(1, 'DANG_HOC', 5), card(2, 'MOI', null), card(3, 'DANG_HOC', -1)];
  assert.equal(pickStudyItem(pending, now, at(10)).theId, 2);
});

test('serves the earliest learning card instead of waiting', () => {
  const pending = [card(1, 'DANG_HOC', 10), card(2, 'HOC_LAI', 1)];
  assert.equal(pickStudyItem(pending, now, at(20)).theId, 2);
});

test('does not pull early cards after the session time is up', () => {
  assert.equal(pickStudyItem([card(1, 'DANG_HOC', 5)], now, at(0)), null);
});

test('returns nothing for an empty queue', () => {
  assert.equal(pickStudyItem([], now, at(10)), null);
});
