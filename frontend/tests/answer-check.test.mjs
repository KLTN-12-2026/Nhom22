import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesAnswer, allowedRatings, letterHint, dueLabel } from '../src/lib/answer-check.mjs';

test('typed answers follow the backend comparison rules', () => {
  assert.equal(matchesAnswer('postpone', ' Postpone. '), true);
  assert.equal(matchesAnswer('color / colour', 'colour'), true);
  assert.equal(matchesAnswer('make up (sth)', 'make up'), true);
  assert.equal(matchesAnswer('postpone', 'postpon'), false);
  assert.equal(matchesAnswer('postpone', ''), false);
});

test('wrong answers cannot claim a remembered card', () => {
  assert.deepEqual(allowedRatings('postpone', 'postpone'), ['QUEN', 'KHO', 'NHO', 'DE']);
  assert.deepEqual(allowedRatings('postpone', 'postpon'), ['QUEN', 'KHO']);
  assert.deepEqual(allowedRatings('receive', 'recieve'), ['QUEN', 'KHO']);
  assert.deepEqual(allowedRatings('receipt', 'recipe'), ['QUEN']);
  assert.deepEqual(allowedRatings('go', ''), ['QUEN']);
});

test('hint keeps the first letter only', () => {
  assert.equal(letterHint('make up'), 'm _ _ _   u _');
});

test('due labels use minutes, hours and days', () => {
  assert.equal(dueLabel(60), '1 phút');
  assert.equal(dueLabel(7200), '2 giờ');
  assert.equal(dueLabel(86400), '1 ngày');
  assert.equal(dueLabel(undefined), '');
});

test('a one letter slip only counts for longer words with the same first letter', () => {
  assert.deepEqual(allowedRatings('effect', 'affect'), ['QUEN']);
  assert.deepEqual(allowedRatings('cat', 'car'), ['QUEN']);
  assert.deepEqual(allowedRatings('postpone', 'postpon'), ['QUEN', 'KHO']);
});
