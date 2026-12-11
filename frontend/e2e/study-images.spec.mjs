import { expect, test } from '@playwright/test';

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+W0VoAAAAASUVORK5CYII=', 'base64');

for (const scenario of [
  { direction: 'EN_VI', method: 'keyboard' },
  { direction: 'VI_EN', method: 'reveal' },
  { direction: 'VI_EN', method: 'check' },
]) {
  test(`study image waits for the answer via ${scenario.method}`, async ({ page }) => {
    const card = (id, tu, nghiaVi, anhId) => ({
      theId: id, thuTu: Number(id), trangThai: 'CHUA_TRA_LOI', tienDo: null,
      the: { id, boTheId: '1', tu, nghiaVi, anhId },
    });
    const session = {
      id: '41', boTheTen: 'Bộ thử ảnh', chieuHoc: scenario.direction, quyThoiGian: 10,
      trangThai: 'DANG_HOC', hetGioAt: new Date(Date.now() + 600000).toISOString(),
      hangDoi: [card('1', 'apple', 'quả táo', '10'), card('2', 'bridge', 'cây cầu', null)],
    };
    let imageRequests = 0;
    await page.route('**/api/v1/**', route => {
      const path = new URL(route.request().url()).pathname;
      if (path.endsWith('/session/profile')) {
        return route.fulfill({ json: { id: '1', tenHienThi: 'Người thử', vaiTro: ['USER'], daHoanTatKhoiDau: true } });
      }
      if (path.endsWith('/csrf')) return route.fulfill({ json: { headerName: 'X-XSRF-TOKEN', token: 't' } });
      if (path.endsWith('/sessions/41')) return route.fulfill({ json: session });
      if (path.endsWith('/sessions/41/reviews')) {
        return route.fulfill({ status: 201, json: { laiTrongPhien: false, tienDo: { version: 1 } } });
      }
      if (path.endsWith('/files/ANH')) {
        imageRequests += 1;
        return route.fulfill({ json: { downloadUrl: new URL('/study-image-fixture.png', route.request().url()).href } });
      }
      return route.fulfill({ status: 404, json: { code: 'NOT_FOUND', message: 'Không có' } });
    });
    await page.route('**/study-image-fixture.png', route => route.fulfill({ body: png, contentType: 'image/png' }));

    await page.goto('/hoc-phien?id=41');
    const front = page.locator('.flipcard-front');
    await expect(front.getByText(scenario.direction === 'EN_VI' ? 'apple' : 'quả táo', { exact: true })).toBeVisible();
    const image = page.getByAltText('Ảnh minh họa từ vựng', { exact: true });
    await expect(image).toHaveCount(0);
    expect(imageRequests).toBe(0);

    if (scenario.method === 'keyboard') {
      await page.keyboard.press('Space');
    } else if (scenario.method === 'reveal') {
      await page.getByRole('button', { name: 'Hiện đáp án' }).click();
    } else {
      await page.getByLabel('Từ tiếng Anh').fill('apple');
      await page.getByRole('button', { name: 'Kiểm tra' }).click();
    }

    await expect(page.getByRole('region', { name: 'Mặt sau' }).getByAltText('Ảnh minh họa từ vựng')).toBeVisible();
    await expect.poll(() => image.evaluate(element => element.naturalWidth)).toBe(1);
    expect(imageRequests).toBe(1);
    const preview = page.getByRole('dialog', { name: 'Ảnh minh họa từ vựng phóng to' });
    const zoom = page.getByRole('button', { name: 'Phóng to ảnh minh họa từ vựng' });
    const hasMouse = await page.evaluate(() => matchMedia('(any-hover: hover)').matches);
    if (hasMouse) {
      await zoom.hover();
      await expect(preview).toBeHidden();
      await zoom.click();
    } else {
      await zoom.tap();
    }
    await expect(preview).toBeVisible();
    const enlarged = preview.getByRole('img');
    await expect.poll(() => enlarged.evaluate(element => element.naturalWidth)).toBe(1);
    const bounds = await enlarged.boundingBox();
    const viewport = page.viewportSize();
    expect(bounds.x + bounds.width / 2).toBeCloseTo(viewport.width / 2, 0);
    expect(bounds.y + bounds.height / 2).toBeCloseTo(viewport.height / 2, 0);
    if (hasMouse) {
      await enlarged.hover();
      await page.mouse.move(0, 0);
      await expect(preview).toBeHidden();
      await expect(zoom).toBeFocused();
      await zoom.press('Enter');
      await expect(preview).toBeVisible();
      await page.keyboard.press('Escape');
    } else {
      await preview.getByRole('button', { name: 'Đóng ảnh' }).tap();
    }
    await expect(preview).toBeHidden();
    await expect(image).toBeVisible();
    await page.getByRole('button', { name: /Quên/ }).click();
    await expect(front.getByText(scenario.direction === 'EN_VI' ? 'bridge' : 'cây cầu', { exact: true })).toBeVisible();
    await expect(image).toHaveCount(0);
    if (scenario.direction === 'EN_VI') {
      await page.getByRole('button', { name: /Lật thẻ/ }).click();
    } else {
      await page.getByRole('button', { name: 'Hiện đáp án' }).click();
    }
    await expect(page.getByRole('region', { name: 'Mặt sau' })).toBeVisible();
    await expect(image).toHaveCount(0);
    expect(imageRequests).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  });
}
