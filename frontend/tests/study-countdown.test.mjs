import test from 'node:test';
import assert from 'node:assert/strict';
import { localMinutes, msToNextMinute, parseClock, span, studyCountdown } from '../src/lib/study-countdown.mjs';

test('parseClock reads HH:mm and HH:mm:ss', () => {
  assert.equal(parseClock('20:00'), 1200);
  assert.equal(parseClock('07:05:00'), 425);
  assert.equal(parseClock(''), null);
  assert.equal(parseClock('25:00'), null);
});

test('span formats minutes and hours', () => {
  assert.equal(span(25), '25 phút');
  assert.equal(span(60), '1 tiếng');
  assert.equal(span(320), '5 tiếng 20 phút');
});

test('studyCountdown covers before, soon, now, late and done', () => {
  assert.equal(studyCountdown({ gioNhac: '20:00', nowMinutes: 1175 }).title, 'Còn 25 phút đến giờ học');
  assert.equal(studyCountdown({ gioNhac: '20:00', nowMinutes: 1175 }).state, 'before');
  assert.equal(studyCountdown({ gioNhac: '20:00', nowMinutes: 1192 }).state, 'soon');
  assert.equal(studyCountdown({ gioNhac: '20:00', nowMinutes: 1200 }).title, 'Đến giờ học rồi');
  const late = studyCountdown({ gioNhac: '20:00', nowMinutes: 1212 });
  assert.equal(late.state, 'late');
  assert.equal(late.title, 'Đã trễ 12 phút');
  assert.equal(studyCountdown({ gioNhac: '20:00', nowMinutes: 1212, done: true }).state, 'done');
  assert.equal(studyCountdown({ gioNhac: null, nowMinutes: 1212 }), null);
});

test('localMinutes uses the learner time zone', () => {
  const at = new Date('2030-01-15T12:30:00Z');
  assert.equal(localMinutes(at, 'Asia/Ho_Chi_Minh'), 19 * 60 + 30);
  assert.equal(localMinutes(at, 'America/New_York'), 7 * 60 + 30);
});

test('msToNextMinute waits until the next minute boundary', () => {
  assert.equal(msToNextMinute(new Date('2030-01-15T12:30:45.000Z')), 15050);
});
