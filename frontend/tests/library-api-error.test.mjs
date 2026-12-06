import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const sessionUrl = `data:text/javascript;base64,${Buffer.from(await readFile(new URL('../src/lib/session-hint.js', import.meta.url), 'utf8')).toString('base64')}`;
const source = (await readFile(new URL('../src/lib/api-client.js', import.meta.url), 'utf8')).replace("'@/lib/session-hint'", JSON.stringify(sessionUrl))
  .replace("'./api-error-messages.mjs'", JSON.stringify(new URL('../src/lib/api-error-messages.mjs', import.meta.url).href));
const { ApiError } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('library failures expose the backend requestId for support', () => {
  const error = new ApiError(404, { code: 'NOT_FOUND', message: 'Không tìm thấy bộ thẻ', fieldErrors: [], requestId: 'library-request' });
  assert.equal(error.traceId, 'library-request');
  assert.match(error.message, /library-request/);
});
