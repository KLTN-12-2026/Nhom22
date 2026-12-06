import assert from 'node:assert/strict';
import test from 'node:test';
import { apiErrorMessages } from '../src/lib/api-error-messages.mjs';

test('a field error equal to the main error appears once with the request ID', () => {
  const message = 'Mật khẩu hiện tại không đúng.';
  assert.equal(apiErrorMessages({ message, requestId: 'abc', fieldErrors: [{ message: message.slice(0, -1) }] }).message,
    message + ' Mã lỗi: abc');
});

test('an already embedded Excel row limit appears once alongside distinct messages', () => {
  const message = 'Tệp Excel có tối đa 1000 dòng dữ liệu.';
  const fieldErrors = [
    { message: 'tối đa 1000 dòng dữ liệu' },
    { message: 'Kiểm tra cột từ' },
    { message: 'Kiểm tra cột từ' },
  ];
  assert.equal(apiErrorMessages({ message, fieldErrors }).message, message + ' Kiểm tra cột từ');
});
