import test from 'node:test';
import assert from 'node:assert/strict';
import { TRIAL_WORDS, trialNext, trialStart } from '../src/lib/trial-lesson.mjs';

test('trial shows every word, then asks for it', () => {
  const { queue } = trialStart();
  assert.equal(queue.length, TRIAL_WORDS.length * 2);
  assert.deepEqual(queue.slice(0, 5).map(item => item.step), Array(5).fill('XEM'));
});

test('a wrong answer comes back until it is right', () => {
  let state = trialStart();
  for (let i = 0; i < 5; i += 1) state = trialNext(state);
  state = trialNext(state, false);
  assert.deepEqual(state.wrong, [0]);
  assert.equal(state.queue.at(-1).index, 0);
  while (state.queue.length) state = trialNext(state, true);
  assert.deepEqual(state.wrong, [0]);
});
