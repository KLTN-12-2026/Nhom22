import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greetsOn } from '../src/lib/mascot.mjs';

test('the mascot only volunteers study nudges on the Today page', () => {
  assert.equal(greetsOn('/hom-nay'), true);
  for (const path of ['/ai-xuong-the', '/bang-xep-hang', '/luyen-tap', '/hoc']) assert.equal(greetsOn(path), false);
});
