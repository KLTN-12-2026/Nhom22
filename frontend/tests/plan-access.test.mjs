import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, nextPlanFor, lowestPlanFor, upgradeFromError, usageLevel, formatLimit, planValue } from '../src/lib/plan-access.mjs';

const plans = [
  { ma: 'FREE', ten: 'Free', giaThang: 0, gioiHanThe: 300, phatAm: true, hanMucAiGiaiThich: 2, baiNangCao: false, hoiThoaiAi: false, hanMucHoiThoai: 0, hanMucPhatAm: 3, hanMucTts: 20 },
  { ma: 'PRO', ten: 'Pro', giaThang: 79000, gioiHanThe: 5000, phatAm: true, hanMucAiGiaiThich: 20, baiNangCao: true, hoiThoaiAi: true, hanMucHoiThoai: 5, hanMucPhatAm: 30, hanMucTts: 150 },
  { ma: 'PREMIUM', ten: 'Premium', giaThang: 129000, gioiHanThe: null, phatAm: true, hanMucAiGiaiThich: 40, baiNangCao: true, hoiThoaiAi: true, hanMucHoiThoai: 20, hanMucPhatAm: 100, hanMucTts: 500 }
];

test('free plan locks AI conversation and points at the cheapest plan that has it', () => {
  const conversation = access({ plans, planCode: 'FREE', feature: 'HOI_THOAI' });
  assert.equal(conversation.locked, true);
  assert.equal(conversation.required.ma, 'PRO');
  assert.equal(access({ plans, planCode: 'PRO', feature: 'HOI_THOAI' }).locked, false);
});

test('quota from the server wins and an empty quota is exhausted with a bigger plan offered', () => {
  const quota = { hanMuc: [{ loai: 'AI_GIAI_THICH', gioiHan: 2, soDung: 2, soGiu: 0, conLai: 0 }] };
  const ai = access({ plans, planCode: 'FREE', quota, feature: 'AI_GIAI_THICH' });
  assert.equal(ai.allowed, true);
  assert.equal(ai.exhausted, true);
  assert.equal(ai.remaining, 0);
  assert.equal(ai.upgrade.ma, 'PRO');
  assert.equal(access({ plans, planCode: 'PREMIUM', quota: { hanMuc: [{ loai: 'AI_GIAI_THICH', gioiHan: 40, conLai: 0 }] }, feature: 'AI_GIAI_THICH' }).upgrade, null);
});

test('admin never sees a lock', () => {
  const conversation = access({ plans, planCode: 'PREMIUM', admin: true, feature: 'HOI_THOAI' });
  assert.equal(conversation.locked, false);
  assert.equal(conversation.upgrade, null);
});

test('server errors become upgrade prompts', () => {
  const limit = upgradeFromError(429, { message: 'hết lượt', details: { quyenLoi: 'HAN_MUC', loai: 'PHAT_AM', gioiHan: 3 } }, plans, 'FREE');
  assert.equal(limit.reason, 'HET_LUOT');
  assert.equal(limit.target.ma, 'PRO');
  const cards = upgradeFromError(422, { message: 'đủ thẻ', details: { quyenLoi: 'GIOI_HAN_THE', goiCanNangCap: 'PREMIUM' } }, plans, 'PRO');
  assert.equal(cards.feature, 'GIOI_HAN_THE');
  assert.equal(cards.target.ma, 'PREMIUM');
  assert.equal(upgradeFromError(422, { message: 'x' }, plans, 'FREE'), null);
  assert.equal(upgradeFromError(429, { details: { quyenLoi: 'HAN_MUC', loai: 'AI_GIAI_THICH', gioiHan: 40 } }, plans, 'PREMIUM').target, null);
});

test('helpers for limits', () => {
  assert.equal(planValue(plans[2], 'GIOI_HAN_THE'), Infinity);
  assert.equal(nextPlanFor(plans, 'GIOI_HAN_THE', 'FREE').ma, 'PRO');
  assert.equal(lowestPlanFor(plans, 'AI_GIAI_THICH').ma, 'FREE');
  assert.equal(usageLevel(250, 300), 'near');
  assert.equal(usageLevel(300, 300), 'full');
  assert.equal(usageLevel(10, null), 'ok');
  assert.equal(formatLimit(null), 'Không giới hạn');
  assert.equal(formatLimit(5000), '5.000');
});

test('free tier limits: practice quota upgrades to Pro and advanced stats is a Pro flag', () => {
  const tiers = plans.map(p => ({ ...p, hanMucLuyenTap: { FREE: 5, PRO: 50, PREMIUM: 200 }[p.ma], thongKeNangCao: p.ma !== 'FREE' }));
  const practice = access({ plans: tiers, planCode: 'FREE', quota: { hanMuc: [{ loai: 'LUYEN_TAP', gioiHan: 5, conLai: 0 }] }, feature: 'LUYEN_TAP' });
  assert.equal(practice.exhausted, true);
  assert.equal(practice.upgrade.ma, 'PRO');
  const stats = access({ plans: tiers, planCode: 'FREE', feature: 'THONG_KE_NANG_CAO' });
  assert.equal(stats.locked, true);
  assert.equal(stats.required.ma, 'PRO');
  assert.equal(access({ plans: tiers, planCode: 'PRO', feature: 'THONG_KE_NANG_CAO' }).locked, false);
  const denied = upgradeFromError(422, { message: 'x', details: { quyenLoi: 'THONG_KE_NANG_CAO', goiCanNangCap: 'PRO' } }, tiers, 'FREE');
  assert.equal(denied.target.ma, 'PRO');
  const limited = upgradeFromError(429, { message: 'x', details: { quyenLoi: 'HAN_MUC', loai: 'LUYEN_TAP', gioiHan: 5 } }, tiers, 'FREE');
  assert.equal(limited.reason, 'HET_LUOT');
  assert.equal(limited.target.ma, 'PRO');
});

test('advanced practice types need the plan flag', () => {
  const free = access({ plans, planCode: 'FREE', feature: 'BAI_NANG_CAO' });
  assert.equal(free.locked, true);
  assert.equal(free.required.ma, 'PRO');
  const denied = upgradeFromError(422, { message: 'x', details: { quyenLoi: 'BAI_NANG_CAO', goiCanNangCap: 'PRO' } }, plans, 'FREE');
  assert.equal(denied.feature, 'BAI_NANG_CAO');
  assert.equal(denied.target.ma, 'PRO');
  assert.equal(access({ plans, planCode: 'PRO', feature: 'BAI_NANG_CAO' }).allowed, true);
});
