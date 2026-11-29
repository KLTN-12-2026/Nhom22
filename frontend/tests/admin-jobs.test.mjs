import test from 'node:test';
import assert from 'node:assert/strict';
import { jobStateLabel, jobStateTone, jobTypeLabel, jobUrl } from '../src/lib/admin-jobs.mjs';
import { exportFilename, DELETION_POLICY } from '../src/lib/privacy-data.mjs';

test('jobUrl only sends filters that are set', () => {
  assert.equal(jobUrl({ page: 0, size: 20 }), '/api/v1/admin/jobs?page=0&size=20');
  assert.equal(jobUrl({ trangThai: 'LOI', loai: 'AI_TAC_VU', page: 2, size: 50 }), '/api/v1/admin/jobs?page=2&size=50&trangThai=LOI&loai=AI_TAC_VU');
});

test('job labels fall back to readable codes', () => {
  assert.equal(jobStateLabel('KHONG_XAC_DINH'), 'Chưa xác định');
  assert.equal(jobStateTone('LOI'), 'bad');
  assert.equal(jobTypeLabel('XOA_TAI_KHOAN'), 'Xóa tài khoản');
  assert.equal(jobTypeLabel('MOI_LA'), 'moi la');
});

test('export filename uses local date', () => {
  assert.equal(exportFilename(new Date(2026, 10, 3, 9)), 'vocablearning-du-lieu-2026-11-03.json');
  assert.ok(DELETION_POLICY.some(([what]) => what.includes('hội thoại AI')));
});
