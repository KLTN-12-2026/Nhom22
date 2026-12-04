import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildXlsx, xlsxHeaders } from '../src/lib/xlsx.mjs';
import { EXCEL_FIELDS, EXCEL_TEMPLATE } from '../src/lib/import-fields.mjs';

test('Excel headers survive XML characters and the template lists every field', async () => {
  assert.deepEqual(await xlsxHeaders(buildXlsx([['word,name', 'meaning"<&>vi'], ['a', 'b']])), ['word,name', 'meaning"<&>vi']);
  assert.deepEqual(await xlsxHeaders(buildXlsx(EXCEL_TEMPLATE)), EXCEL_FIELDS);
});
test('Excel rejects duplicate, blank and missing headers and non-Excel files', async () => {
  for (const rows of [[['tu', 'tu']], [['tu', '', 'x']], [[]]]) await assert.rejects(xlsxHeaders(buildXlsx(rows)));
  await assert.rejects(xlsxHeaders(new TextEncoder().encode('tu,nghiaVi\na,b\n')), /xlsx/);
});
