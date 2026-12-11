import { expect, test } from '@playwright/test';

test('missing session or result keeps navigation and centers the message', async ({ page }, testInfo) => {
  await page.route('**/api/v1/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/session/profile')) {
      return route.fulfill({ json: { id: '1', tenHienThi: 'Người thử', vaiTro: ['USER'], daHoanTatKhoiDau: true } });
    }
    if (path.endsWith('/me/avatar')) return route.fulfill({ status: 204 });
    return route.fulfill({ status: 404, json: { code: 'NOT_FOUND' } });
  });

  const viewports = testInfo.project.name === 'mobile'
    ? [{ width: 390, height: 844 }]
    : [{ width: 768, height: 900 }, { width: 1280, height: 900 }];
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      for (const route of ['/hoc-phien', '/luyen-tap-lam-bai', '/hoc-tong-ket', '/luyen-tap-ket-qua']) {
        await page.goto(route);
        const main = page.getByRole('main');
        const error = main.getByRole('alert').filter({ hasText: 'Thiếu mã' });
        await expect(error.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.locator('.app-header')).toBeVisible();
        await expect(error.getByRole('link')).toBeVisible();
        const sheet = await error.boundingBox();
        const content = await main.boundingBox();
        expect(Math.abs(sheet.x + sheet.width / 2 - content.x - content.width / 2)).toBeLessThan(3);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      }
    }
  }
});

test('exam date starts tomorrow in the account time zone', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-11T20:00:00Z'));
  await page.route('**/api/v1/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/session/profile')) {
      return route.fulfill({ json: {
        id: '1', tenHienThi: 'Người thử', muiGio: 'Pacific/Honolulu', vaiTro: ['USER'], daHoanTatKhoiDau: true,
      } });
    }
    if (path.endsWith('/me/exam-goal') || path.endsWith('/me/avatar')) return route.fulfill({ status: 204 });
    return route.fulfill({ status: 404, json: { code: 'NOT_FOUND' } });
  });

  await page.goto('/muc-tieu-thi');
  const input = page.getByLabel('Ngày thi');
  await expect(input).toHaveAttribute('min', '2026-12-12');
  await input.fill('2026-12-11');
  expect(await input.evaluate(element => element.validity.rangeUnderflow)).toBe(true);
  await input.fill('2026-12-12');
  expect(await input.evaluate(element => element.checkValidity())).toBe(true);
});
