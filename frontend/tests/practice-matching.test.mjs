import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeMatchingAnswers, unavailableMeaningIds } from '../src/lib/practice-matching.mjs';

const question = {
  cotTrai: ['t1', 't2', 't3'].map(id => ({ id })),
  cotPhai: ['n1', 'n2', 'n3'].map(id => ({ id })),
};

test('only meanings selected by another row are unavailable', () => {
  const answers = { t1: 'n1', t2: 'n2', t3: '' };
  assert.deepEqual(unavailableMeaningIds(answers, 't1'), new Set(['n2']));
  assert.deepEqual(unavailableMeaningIds(answers, 't2'), new Set(['n1']));
  assert.deepEqual(unavailableMeaningIds(answers, 't3'), new Set(['n1', 'n2']));
});

test('replacing or clearing a selection releases its former meaning', () => {
  assert.deepEqual(unavailableMeaningIds({ t1: 'n2' }, 't2'), new Set(['n2']));
  assert.deepEqual(unavailableMeaningIds({}, 't2'), new Set());
});

test('restoring duplicates keeps the first row in question order', () => {
  const saved = Object.freeze({ t2: 'n1', t1: 'n1', t3: 'n2' });
  assert.deepEqual(normalizeMatchingAnswers(question, saved), { t1: 'n1', t3: 'n2' });
});

test('restoring drops stale pairs and preserves valid distinct choices', () => {
  assert.deepEqual(normalizeMatchingAnswers(question, { t1: 'n3', t2: 'old', t3: 'n1', old: 'n2' }),
    { t1: 'n3', t3: 'n1' });
  assert.deepEqual(normalizeMatchingAnswers(question, null), {});
});
