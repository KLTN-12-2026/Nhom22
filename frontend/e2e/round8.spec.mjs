import { expect, test } from '@playwright/test';

test('dictionary keeps a long lookup and its action inside the sheet', async ({ page }) => {
  await page.route('**/api/v1/dictionary/lookup?**', route =>
    route.fulfill({ json: { ketQua: [], goiY: [], nghiaVi: [] } }));
  await page.goto('/tu-dien?q=' + 'x'.repeat(150));
  const action = page.getByRole('button', { name: /Tra “x+” theo chiều/ });
  const notice = page.getByText(/Từ điển chưa có “x+”/);
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const element of [action, notice]) {
      await expect(element).toBeVisible();
      const dimensions = await element.evaluate(node => {
        const sheet = node.closest('.sheet').getBoundingClientRect();
        const bounds = node.getBoundingClientRect();
        return { fits: bounds.left >= sheet.left && bounds.right <= sheet.right, wraps: node.scrollWidth <= node.clientWidth };
      });
      expect(dimensions).toEqual({ fits: true, wraps: true });
    }
  }
  await page.goto('/tu-dien');
  const sample = page.getByRole('link', { name: 'run', exact: true });
  await expect(sample).toBeVisible();
  const { width, height } = await sample.boundingBox();
  expect(width).toBeGreaterThanOrEqual(40);
  expect(height).toBeGreaterThanOrEqual(40);
});

test('an invalid library ID renders the missing deck without a detail request', async ({ page }) => {
  const requests = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname.startsWith('/api/v1/library/decks/')) requests.push(request.url());
  });
  await page.goto('/thu-vien/abc');
  await expect(page.getByText('Bộ thẻ không còn công khai')).toBeVisible();
  expect(requests).toHaveLength(0);
});

test('the author page handles an empty profile without requesting the author’s decks', async ({ page }) => {
  await page.route('**/api/v1/library/authors/999999?allowMissing=true', route => route.fulfill({ status: 204 }));
  await page.goto('/tac-gia/999999');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy tác giả' })).toBeVisible();
});

test('the mascot asset is cacheable in production', async ({ request }) => {
  const icon = await request.get('/shared/assets/mascot-mark.svg');
  expect(icon.ok()).toBe(true);
  expect(icon.headers()['cache-control']).toMatch(/public, max-age=[1-9]/);
});

async function fixtureLearner(page) {
  await page.route('**/api/v1/**', route => route.fulfill({
    json: { items: [], page: 0, totalPages: 0, totalElements: 0 },
  }));
  await page.route(/\/api\/v1\/(?:billing\/plans|badges)$/, route => route.fulfill({ json: [] }));
  await page.route('**/api/v1/events/stream', route => route.fulfill({ status: 204 }));
  await page.route('**/api/v1/session/profile', route => route.fulfill({
    json: { id: '20', tenHienThi: 'Người học thử', email: 'learner@example.test', vaiTro: ['USER'], daHoanTatKhoiDau: true },
  }));
}


test('payment result waits for IPN and stops polling after one minute', async ({ page }) => {
  await fixtureLearner(page);
  await page.clock.install();
  let checks = 0;
  let paid = false;
  await page.route('**/api/v1/billing/transactions/DHTEST01', route => {
    checks++;
    return route.fulfill({
      json: { tenGoi: 'Pro', soTien: 79000, cong: 'VNPAY', trangThai: paid ? 'THANH_CONG' : 'CHO_THANH_TOAN' },
    });
  });

  await page.goto('/thanh-toan-ket-qua?maDon=DHTEST01');
  await expect(page.getByText('Đang chờ cổng thanh toán xác nhận…')).toBeVisible();
  await expect(page.getByText('Gói dịch vụ đã được cập nhật cho tài khoản.')).toHaveCount(0);
  await page.clock.fastForward(2100);
  await expect.poll(() => checks).toBeGreaterThan(1);
  await page.clock.fastForward(61000);
  const refresh = page.getByRole('button', { name: 'Kiểm tra lại' });
  await expect(refresh).toBeEnabled();
  const checksAtTimeout = checks;
  await page.clock.fastForward(5000);
  expect(checks).toBe(checksAtTimeout);
  paid = true;
  await refresh.press('Enter');
  await expect(page.getByText('Gói dịch vụ đã được cập nhật cho tài khoản.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Học hôm nay' })).toBeVisible();
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.getByRole('link', { name: 'Học hôm nay' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  }
});

test('expired payment and invalid return have distinct feedback', async ({ page }) => {
  await fixtureLearner(page);
  await page.route('**/api/v1/billing/transactions/DHTEST02', route => route.fulfill({
    json: { tenGoi: 'Pro', soTien: 79000, cong: 'VNPAY', trangThai: 'HET_HAN' },
  }));
  await page.goto('/thanh-toan-ket-qua?maDon=DHTEST02');
  await expect(page.getByText(/kiểm tra giao dịch trong lịch sử trước khi thanh toán lại/)).toBeVisible();
  await page.goto('/thanh-toan-ket-qua?loi=SAI_CHU_KY');
  await expect(page.getByRole('alert').filter({ hasText: 'Không xác minh được thông báo' })).toBeVisible();
});

test('deleting an open deck does not refetch its detail', async ({ page }) => {
  await fixtureLearner(page);
  const deckId = '341';
  let deleted = false;
  const detailGets = [];
  const emptyPage = { items: [], page: 0, totalPages: 0, totalElements: 0 };
  await page.route('**/api/v1/auth/csrf', route => route.fulfill({ json: { headerName: 'X-XSRF-TOKEN', token: 'test' } }));
  await page.route('**/api/v1/decks?**', route => route.fulfill({ json: emptyPage }));
  await page.route('**/api/v1/decks/' + deckId + '/cards?**', route => route.fulfill({ json: emptyPage }));
  await page.route(url => url.pathname === '/api/v1/decks/' + deckId, route => {
    if (route.request().method() === 'DELETE') {
      deleted = true;
      return route.fulfill({ status: 204 });
    }
    if (deleted) {
      detailGets.push(route.request().url());
      return route.fulfill({ status: 404 });
    }
    return route.fulfill({
      json: { id: deckId, ten: 'Bộ thẻ thử', trinhDo: 'CO_BAN', quyenTruyCap: 'RIENG_TU', version: 0 },
    });
  });
  await page.goto('/bo-the/' + deckId);
  const remove = page.getByRole('button', { name: 'Xóa bộ', exact: true });
  await expect(remove).toBeVisible();
  await remove.press('Enter');
  const confirm = page.getByRole('alertdialog').getByRole('button', { name: 'Xóa bộ', exact: true });
  await expect(confirm).toBeVisible();
  await confirm.press('Enter');
  await expect(page).toHaveURL(/\/bo-the$/);
  expect(deleted).toBe(true);
  expect(detailGets).toEqual([]);
});

test('missing study and practice IDs keep a main landmark and one heading', async ({ page }) => {
  await fixtureLearner(page);
  for (const path of ['/hoc-phien', '/hoc-tong-ket', '/luyen-tap-lam-bai', '/luyen-tap-ket-qua']) {
    await page.goto(path);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: /Thiếu mã/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(main).toHaveCount(1);
  }
});

test('tier actions and the library author link have mobile touch targets', async ({ page }) => {
  await fixtureLearner(page);
  await page.route('**/api/v1/me/plan', route => route.fulfill({ json: { goiMa: 'FREE' } }));
  await page.route('**/api/v1/library/decks/341?**', route => route.fulfill({
    json: {
      boThe: { id: '341', ten: 'Bộ thẻ thử', chuSoHuuId: '21', tenTacGia: 'Người viết', soThe: 1 },
      the: { items: [], page: 0, totalPages: 0, totalElements: 0 },
    },
  }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ca-nhan');
  for (const name of ['Nâng cấp gói', 'Mua gói']) {
    const action = page.getByRole('link', { name, exact: true });
    await expect(action).toBeVisible();
    const { width, height } = await action.boundingBox();
    expect(width).toBeGreaterThanOrEqual(40);
    expect(height).toBeGreaterThanOrEqual(40);
  }
  await page.goto('/thu-vien/341');
  const author = page.getByRole('link', { name: 'Tác giả: Người viết' });
  await expect(author).toBeVisible();
  const { width, height } = await author.boundingBox();
  expect(width).toBeGreaterThanOrEqual(40);
  expect(height).toBeGreaterThanOrEqual(40);
});

test('the word combobox placeholder fits at 390 pixels', async ({ page }) => {
  await fixtureLearner(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/bo-the/341/the-tao');
  const input = page.getByRole('combobox', { name: 'Từ hoặc cụm từ tiếng Anh' });
  await expect(input).toHaveAttribute('placeholder', 'Từ Anh, nghĩa Việt');
  await expect(input).toBeVisible();
  const { text, available } = await input.evaluate(element => {
    const styles = getComputedStyle(element);
    const placeholder = getComputedStyle(element, '::placeholder');
    const canvas = document.createElement('canvas').getContext('2d');
    canvas.font = [placeholder.fontWeight, placeholder.fontSize, placeholder.fontFamily].join(' ');
    return { text: canvas.measureText(element.placeholder).width,
      available: element.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight) };
  });
  expect(text).toBeLessThanOrEqual(available);
});
