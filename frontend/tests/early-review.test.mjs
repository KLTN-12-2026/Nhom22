import test from 'node:test';
import assert from 'node:assert/strict';
import { isScheduleKept } from '../src/lib/fx.js';

const due = '2026-12-10T01:00:00Z';

test('early review that keeps the due date is recognised', () => {
  assert.equal(isScheduleKept({ truoc: { trangThai: 'ON_TAP', hanOnAt: due }, tienDo: { hanOnAt: due } }), true);
});

test('new cards and rescheduled cards are not marked as kept', () => {
  assert.equal(isScheduleKept({ truoc: { trangThai: 'MOI', hanOnAt: null }, tienDo: { hanOnAt: due } }), false);
  assert.equal(isScheduleKept({ truoc: { trangThai: 'ON_TAP', hanOnAt: due }, tienDo: { hanOnAt: '2026-12-25T01:00:00Z' } }), false);
});
