import test from 'node:test';
import assert from 'node:assert/strict';
import { chosenSteps, emailSteps, stepTime, toggleStep } from '../src/lib/browser-notify.mjs';

test('chosenSteps keeps canonical order and defaults to all milestones', () => {
  assert.deepEqual(chosenSteps(null), [-60, -30, -10, 0, 10, 60]);
  assert.deepEqual(chosenSteps([60, 0, 5]), [0, 60]);
});

test('toggleStep adds and removes in canonical order', () => {
  assert.deepEqual(toggleStep([0, 60], -30), [-30, 0, 60]);
  assert.deepEqual(toggleStep([0, 60], 0), [60]);
  assert.deepEqual(toggleStep(null, 60), [-60, -30, -10, 0, 10]);
});

test('emailSteps uses -30/+10 or falls back to the earliest chosen milestone', () => {
  assert.deepEqual(emailSteps(null), [-30, 10]);
  assert.deepEqual(emailSteps([-10, 10]), [10]);
  assert.deepEqual(emailSteps([0, 60]), [0]);
  assert.deepEqual(emailSteps([]), []);
});

test('stepTime skips milestones outside the day', () => {
  assert.equal(stepTime('20:00', -30), '19:30');
  assert.equal(stepTime('23:30', 60), '');
});
