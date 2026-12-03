import test from 'node:test';
import assert from 'node:assert/strict';
import { splitStory } from '../src/lib/story.mjs';

test('marks only whole target words, ignoring case', () => {
  const parts = splitStory('Budget cuts. The budgeting team set a budget.', [{ theId: '1', tu: 'budget' }]);
  assert.deepEqual(parts.filter(p => p.word).map(p => p.text), ['Budget', 'budget']);
  assert.equal(parts.map(p => p.text + (p.tail || '')).join(''), 'Budget cuts. The budgeting team set a budget.');
  assert.equal(parts.at(-1).tail, '.');
});

test('keeps text untouched without words and escapes symbols', () => {
  assert.deepEqual(splitStory('Hello', []), [{ text: 'Hello' }]);
  const parts = splitStory('Use e.g. here, not egg.', [{ theId: '2', tu: 'e.g' }]);
  assert.deepEqual(parts.filter(p => p.word).map(p => p.text), ['e.g']);
});
