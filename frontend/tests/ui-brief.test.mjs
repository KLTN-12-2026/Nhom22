import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('the UI brief defines all GT acceptance criteria referenced by the project', async () => {
  const brief = await readFile(new URL('../design/YEU_CAU_GIAO_DIEN.md', import.meta.url), 'utf8');
  const criteria = [...brief.matchAll(/^\| (GT\d{2}) \| .+ \|$/gm)].map(match => match[1]);
  assert.deepEqual(criteria, Array.from({ length: 12 }, (_, index) => 'GT' + String(index + 1).padStart(2, '0')));
});
