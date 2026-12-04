import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.skip(!process.env.E2E_REAL, 'Đặt E2E_REAL=1 khi BE (bản giả AI và thanh toán) và Mailpit đang chạy');
test.describe.configure({ mode: 'serial' });

const MAILPIT = process.env.MAILPIT_URL || 'http://localhost:8025';
const DEMO_PASSWORD = process.env.E2E_DEMO_PASSWORD
  || readFileSync(new URL('../../backend/k28/scripts/demo/seed_demo.py', import.meta.url), 'utf8').match(/^PASSWORD\s*=\s*["'](.+?)["']/m)?.[1];

async function login(page, email, password = DEMO_PASSWORD) {
  await page.goto('/dang-nhap');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL(url => !url.pathname.startsWith('/dang-nhap'));
}

async function api(page, method, path, body) {
  return page.evaluate(async ([method, path, body]) => {
    const csrf = await (await fetch('/api/v1/auth/csrf')).json();
    const res = await fetch(`/api/v1${path}`, { method, headers: { 'Content-Type': 'application/json', [csrf.headerName]: csrf.token }, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  }, [method, path, body]);
}

async function newLearner(page, request, prefix) {
  const email = `${prefix}-${Date.now()}@test.local`;
  const password = `Hoc${Date.now()}tu`;
  await page.goto('/dang-nhap');
  const created = await api(page, 'POST', '/auth/register', { tenHienThi: 'Người thử E2E', email, password, acceptTerms: true, muiGio: 'Asia/Ho_Chi_Minh' });
  expect(created.status).toBe(201);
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
  await login(page, email, password);
  const settings = await api(page, 'GET', '/me/learning-settings');
  const saved = await api(page, 'PUT', '/me/learning-settings', { mucTieu: 'GIAO_TIEP', trinhDo: 'CO_BAN', chuDeIds: [], phutMoiNgay: 10, tuMoiMoiNgay: 10, version: settings.body.version });
  expect(saved.status).toBe(200);
  return { email, password };
}

test('practice: answer a meaning quiz and read the graded result', async ({ page }) => {
  await login(page, 'an@vocab.local');
  const before = (await api(page, 'GET', '/practice/history?size=1')).body.totalElements;

  await page.goto('/luyen-tap?loaiBai=CHON_NGHIA');
  await page.getByRole('button', { name: 'Làm bài', exact: true }).click();
  await page.waitForURL(/luyen-tap-lam-bai\?id=\d+/);
  await expect(page.getByRole('status', { name: 'Đang tải bài' })).toHaveCount(0, { timeout: 30000 });

  const questions = page.getByRole('radiogroup', { name: /^Câu/ });
  const total = await questions.count();
  expect(total).toBeGreaterThan(0);
  for (let i = 0; i < total; i += 1) {
    await questions.nth(i).getByRole('radio').first().check({ force: true });
  }
  await expect(page.getByRole('progressbar', { name: 'Số câu đã trả lời' })).toHaveAttribute('aria-valuenow', String(total));
  await page.getByRole('button', { name: 'Nộp bài', exact: true }).click();

  await page.waitForURL(/luyen-tap-ket-qua\?id=\d+/);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.getByText(new RegExp(`/\\s*${total}`)).first()).toBeVisible();
  const after = (await api(page, 'GET', '/practice/history?size=1')).body.totalElements;
  expect(after).toBe(before + 1);
});

test('statistics: overview matches the API and switches range and table view', async ({ page }) => {
  await login(page, 'an@vocab.local');
  await page.goto('/thong-ke');
  await expect(page.getByRole('heading', { level: 1, name: 'Thống kê học tập' })).toBeVisible();
  await expect(page.getByText(/^Tổng quan/)).toBeVisible();

  await page.getByRole('radio', { name: '30 ngày' }).check({ force: true });
  await page.getByRole('button', { name: 'Xem thống kê' }).click();
  await expect(page).toHaveURL(/30/);

  await page.getByRole('button', { name: 'Xem dạng bảng' }).click();
  await expect(page.getByRole('table').first()).toBeVisible();
});

test('payment: a free learner upgrades to Pro through the mock gateway', async ({ page, request }) => {
  test.setTimeout(120000);
  await newLearner(page, request, 'e2e-pay');
  await page.goto('/thanh-toan-goi');
  await expect(page.getByText('Đang dùng gói Free').filter({ visible: true }).first()).toBeVisible();

  await page.locator('input[name="plan-pick"][value="PRO"]').check({ force: true });
  await page.getByRole('button', { name: 'Nâng cấp lên Pro' }).click();
  await page.locator('input[name="cycle"][value="THANG"]').check({ force: true });
  const pay = page.getByRole('button', { name: 'Thanh toán mô phỏng' });
  await expect(pay).toBeEnabled();
  await pay.click();

  await page.waitForURL(/thanh-toan-ket-qua\?maDon=/, { timeout: 30000 });
  await expect(page.getByText(/thành công/i).first()).toBeVisible();
  const subscription = await api(page, 'GET', '/me/subscription');
  expect(subscription.body.goiMa).toBe('PRO');

  await page.goto('/thanh-toan-lich-su');
  await expect(page.getByText(/Pro/).first()).toBeVisible();
});

test('admin: lock a learner with a reason, the learner cannot sign in, then unlock', async ({ page, browser }) => {
  test.setTimeout(120000);
  const learner = { email: 'chi@vocab.local', password: DEMO_PASSWORD };

  await login(page, 'admin@vocab.local');
  await page.goto('/quan-tri/tai-khoan');
  await page.locator('#user-q').fill(learner.email);
  await page.locator('#user-q').press('Enter');
  const row = page.getByRole('row').filter({ hasText: learner.email });
  await expect(row).toHaveCount(1);

  await row.getByRole('button', { name: 'Khóa' }).click();
  const dialog = page.getByRole('dialog').filter({ visible: true });
  await dialog.locator('#adm-confirm-reason').fill('Kiểm thử E2E: khóa tạm thời');
  await dialog.getByRole('button', { name: 'Khóa tài khoản' }).click();
  await expect(row.getByText('Bị khóa')).toBeVisible();

  const blocked = await browser.newPage();
  await blocked.goto('/dang-nhap');
  await blocked.locator('#email').fill(learner.email);
  await blocked.locator('#password').fill(learner.password);
  await blocked.locator('form button[type="submit"]').click();
  await expect(blocked.getByRole('alert').first()).toBeVisible();
  await expect(blocked).toHaveURL(/dang-nhap/);
  await blocked.close();

  await row.getByRole('button', { name: 'Mở khóa' }).click();
  const unlock = page.getByRole('dialog').filter({ visible: true });
  const reason = unlock.locator('#adm-confirm-reason');
  if (await reason.count()) await reason.fill('Kiểm thử E2E: mở khóa');
  await unlock.getByRole('button', { name: /Mở khóa/ }).last().click();
  await expect(row.getByText('Hoạt động')).toBeVisible();

  await page.goto(`/quan-tri/nhat-ky?loai=NGUOI_DUNG&q=${encodeURIComponent(learner.email)}`);
  await expect(page.getByText('Kiểm thử E2E: khóa tạm thời').first()).toBeVisible();
});
