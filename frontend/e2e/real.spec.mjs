import { expect, test } from '@playwright/test';

test.skip(!process.env.E2E_REAL, 'Đặt E2E_REAL=1 khi BE và Mailpit đang chạy');

const MAILPIT = process.env.MAILPIT_URL || 'http://localhost:8025';

test('register, verify by mail, study one session and see the summary', async ({ page, request }) => {
  test.setTimeout(120000);
  const email = `e2e-${Date.now()}@test.local`;
  const password = `Hoc${Date.now()}tu`;

  await page.goto('/dang-ky');
  await page.locator('#name').fill('Người thử E2E');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#confirm').fill(password);
  await page.locator('input[name="acceptTerms"]').check({ force: true });
  await page.locator('form button[type="submit"]').click();

  let token;
  await expect.poll(async () => {
    const found = await (await request.get(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`)).json();
    if (!found.messages?.length) return false;
    const mail = await (await request.get(`${MAILPIT}/api/v1/message/${found.messages[0].ID}`)).json();
    token = mail.HTML.match(/token=([^"&]+)/)?.[1];
    return !!token;
  }, { timeout: 30000 }).toBe(true);
  await page.goto(`/xac-thuc-email?token=${token}`);
  await expect(page.locator('h1')).toHaveText('Email đã được xác thực', { timeout: 30000 });

  await page.goto('/dang-nhap');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL(/bat-dau|hom-nay/);

  await page.evaluate(async () => {
    const csrf = await (await fetch('/api/v1/auth/csrf')).json();
    const send = async (method, path, body) => {
      const res = await fetch(`/api/v1${path}`, { method, headers: { 'Content-Type': 'application/json', [csrf.headerName]: csrf.token }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error(`${path} ${res.status} ${await res.text()}`);
      return res.status === 204 ? null : res.json();
    };
    const settings = await (await fetch('/api/v1/me/learning-settings')).json();
    await send('PUT', '/me/learning-settings', { mucTieu: 'GIAO_TIEP', trinhDo: 'CO_BAN', chuDeIds: [], phutMoiNgay: 10, tuMoiMoiNgay: 10, version: settings.version });
    const deck = await send('POST', '/decks', { ten: 'Bộ E2E', trinhDo: 'CO_BAN', quyenTruyCap: 'RIENG_TU' });
    await send('POST', `/decks/${deck.id}/cards`, { tu: 'lantern', nghiaVi: 'đèn lồng', viDuEn: 'She lit a lantern.', viDuThem: [{ viDuEn: 'Lanterns hung above the street.', dichVi: 'Đèn lồng treo trên phố.' }] });
    await send('POST', `/decks/${deck.id}/cards`, { tu: 'harbor', nghiaVi: 'bến cảng' });
  });

  await page.goto('/hom-nay');
  await page.locator('[data-tour="start-session"]').click();
  await page.waitForURL(/hoc-phien/);
  await expect(page.locator('.flash-word')).toHaveText('lantern');
  await page.keyboard.press('Space');
  await expect(page.getByText('Lanterns hung above the street.')).toBeVisible();
  await page.waitForTimeout(1100);
  await page.getByRole('button', { name: /Dễ/ }).click();
  await expect(page.locator('.flash-word').first()).toHaveText('harbor');
  await page.keyboard.press('Space');
  await page.waitForTimeout(1100);
  await page.getByRole('button', { name: /Dễ/ }).click();
  await page.waitForURL(/hoc-tong-ket/);
  await expect(page.locator('h1')).toBeVisible();

  const today = await page.evaluate(async () => (await fetch('/api/v1/learning/today')).json());
  expect(today.daHocHomNay.soLuot).toBe(2);
  expect(today.soTheMoiDaHoc).toBe(2);
});
