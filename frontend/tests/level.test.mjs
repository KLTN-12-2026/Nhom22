import test from 'node:test';
import assert from 'node:assert/strict';
import { describeNewCards, describeSuggestion, settingsWithLevel } from '../src/lib/level.mjs';
import { sessionProgress, reviewWhileWaiting } from '../src/lib/study-queue.mjs';
import { defaultRows, duplicateNote } from '../src/lib/csv-duplicates.mjs';

test('new card explanation names the level and the harder words', () => {
  assert.equal(describeNewCards({ trinhDo: 'TRUNG_CAP', soDungTam: 7, soThuThach: 2, soOnNhe: 1, soBuMuc: 0 }),
    '10 từ mới hợp trình độ Trung cấp: 7 từ đúng tầm, 2 từ thử thách, 1 từ dễ hơn.');
  assert.equal(describeNewCards(null), '');
});

test('suggestion text carries the measured retention', () => {
  assert.equal(describeSuggestion({ trinhDoDeXuat: 'NANG_CAO', soLuot: 40, soNho: 38, soNgay: 14 }),
    '14 ngày qua bạn nhớ 95% trong 40 lượt ôn. Đổi sang trình độ Nâng cao?');
});

test('changing level keeps the other settings', () => {
  assert.deepEqual(settingsWithLevel({ mucTieu: 'TOEIC', phutMoiNgay: 20, tuMoiMoiNgay: 5, chuDeIds: ['1'], version: 3 }, 'CO_BAN'),
    { trinhDo: 'CO_BAN', mucTieu: 'TOEIC', phutMoiNgay: 20, tuMoiMoiNgay: 5, chuDeIds: ['1'], version: 3 });
});

test('cards still in short steps move the progress bar', () => {
  const queue = [
    { theId: '1', the: {}, trangThai: 'DA_TRA_LOI', tienDo: { trangThai: 'ON_TAP' } },
    { theId: '2', the: {}, trangThai: 'CHUA_TRA_LOI', tienDo: { trangThai: 'DANG_HOC', buocHoc: 1 } },
    { theId: '3', the: {}, trangThai: 'CHUA_TRA_LOI', tienDo: { trangThai: 'HOC_LAI', buocHoc: 0 } },
    { theId: '4', the: {}, trangThai: 'CHUA_TRA_LOI', tienDo: { trangThai: 'MOI', buocHoc: 0 } }
  ];

  assert.deepEqual(sessionProgress(queue), { total: 4, done: 1, learning: 2, percent: 53.75 });
  assert.deepEqual(reviewWhileWaiting(queue.slice(1)).map(item => item.theId), ['2', '3']);
});

test('duplicate csv rows are not preselected and say what they repeat', () => {
  const rows = [
    { rowNumber: 2, valid: true, data: { tu: 'ledger' }, theTrungIds: [], dongTrungNumbers: [3] },
    { rowNumber: 3, valid: true, data: { tu: 'ledger' }, theTrungIds: [], dongTrungNumbers: [2] },
    { rowNumber: 4, valid: true, data: { tu: 'audit' }, theTrungIds: ['9'], dongTrungNumbers: [] },
    { rowNumber: 5, valid: false }
  ];

  assert.deepEqual(defaultRows(rows), [2]);
  assert.match(duplicateNote(rows[1]), /Trùng với dòng 2 trong tệp\. Chưa chọn/);
  assert.match(duplicateNote(rows[2]), /thẻ “audit” đã có trong bộ/);
});
