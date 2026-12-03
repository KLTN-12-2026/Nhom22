import { expect, test } from '@playwright/test';
import { TRIAL_WORDS } from '../src/lib/trial-lesson.mjs';

test('a guest learns five words without an account', async ({ page }) => {
  await page.route('**/api/v1/**', route => route.fulfill({ status: 401, json: { code: 'UNAUTHENTICATED', message: 'Chưa đăng nhập' } }));
  await page.goto('/');
  await page.getByRole('link', { name: 'Học thử 5 từ' }).click();
  await expect(page.getByRole('heading', { name: 'Học thử 5 từ trong 3 phút' })).toBeVisible();
  for (const word of TRIAL_WORDS) {
    await expect(page.getByText(word.viDuEn)).toBeVisible();
    await page.getByRole('button', { name: 'Đã xem, từ tiếp theo' }).click();
  }
  const input = page.getByLabel('Từ tiếng Anh');
  await input.fill('wrong');
  await page.getByRole('button', { name: 'Kiểm tra' }).click();
  await expect(page.getByText('sẽ hỏi lại ở cuối bài')).toBeVisible();
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  for (const word of [...TRIAL_WORDS.slice(1), TRIAL_WORDS[0]]) {
    await expect(page.getByText(word.nghiaVi)).toBeVisible();
    await input.fill(word.tu.toUpperCase());
    await input.press('Enter');
    await expect(page.getByText('Đúng.', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Tiếp tục' }).click();
  }
  await expect(page.getByText('Từ cần gặp lại sớm: receipt.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tạo tài khoản miễn phí' })).toHaveAttribute('href', '/dang-ky');
});
