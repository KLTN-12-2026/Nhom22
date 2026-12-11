import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REALTIME_KEYS, handledId, incidentMessage, keysFor, parseEvent } from '../src/lib/realtime.mjs';
import { ADMIN_SECTIONS, inboxTarget, inboxUrl, quietKey } from '../src/lib/admin-realtime.mjs';

test('every learner event has a mapping', () => {
  const types = ['THONG_BAO_MOI', 'THONG_BAO_HE_THONG', 'TAI_KHOAN_BI_KHOA', 'GOI_THAY_DOI', 'THANH_TOAN', 'YEU_CAU_AI', 'PHIEN_HOC_MOI', 'YEU_CAU_CONG_KHAI'];
  assert.deepEqual(Object.keys(REALTIME_KEYS).sort(), types.sort());
});

test('parseEvent reads loai and id and survives bad data', () => {
  assert.deepEqual(parseEvent('{"loai":"YEU_CAU_AI","id":"7"}'), { loai: 'YEU_CAU_AI', id: '7' });
  assert.deepEqual(parseEvent('{"loai":"THONG_BAO_MOI","id":""}'), { loai: 'THONG_BAO_MOI', id: null });
  assert.deepEqual(parseEvent('not json'), { loai: '', id: null });
});

test('keysFor targets the queries each event changes', () => {
  assert.deepEqual(keysFor('YEU_CAU_AI', '7')[0], ['ai-request', '7']);
  assert.deepEqual(keysFor('MUC_QUAN_TRI_THAY_DOI', 'HO_TRO:7'), []);
  assert.ok(keysFor('THONG_BAO_MOI').some(key => key[0] === 'support-tickets'));
  assert.deepEqual(keysFor('UNKNOWN'), []);
  assert.deepEqual(keysFor('TAI_KHOAN_BI_KHOA'), []);
  assert.ok(keysFor('THONG_BAO_MOI').some(key => key[0] === 'me'));
});

test('admin inbox filters on the server and only links to known admin routes', () => {
  assert.equal(inboxUrl({ unread: true, section: 'HSSV', page: 2 }), '/api/v1/admin/notifications?page=2&size=20&muc=HSSV&chuaDoc=true');
  assert.equal(inboxTarget({ muc: 'HO_TRO', doiTuongId: '42' }), '/quan-tri/tiep-nhan-ho-tro?muc=42');
  assert.equal(inboxTarget({ muc: 'TAI_KHOAN', doiTuongId: '90' }), '/quan-tri/tai-khoan?nguoi=90');
  assert.equal(inboxTarget({ muc: 'UNKNOWN', doiTuongId: '90' }), '/quan-tri');
  assert.ok(ADMIN_SECTIONS.HSSV[2].some(key => key[0] === 'admin-student-pending'));
  assert.notEqual(quietKey(1), quietKey(2));
});

test('incidentMessage describes component state and job failures', () => {
  assert.deepEqual(incidentMessage('REDIS:DOWN'), { text: 'Redis không phản hồi', bad: true });
  assert.equal(incidentMessage('CSDL:UP').bad, false);
  assert.equal(incidentMessage('TAC_VU:12').bad, true);
  assert.equal(incidentMessage('KHAC:DOWN'), null);
});

test('handledId extracts the id only for the matching kind', () => {
  assert.equal(handledId('BAO_CAO:7', 'BAO_CAO'), '7');
  assert.equal(handledId('CONG_KHAI:7', 'BAO_CAO'), null);
  assert.equal(handledId(null, 'BAO_CAO'), null);
});
