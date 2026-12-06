import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { test, verificationToken } from './learner-fixture.mjs';
import { buildXlsx, XLSX_TYPE, xlsxHeaders } from '../src/lib/xlsx.mjs';

test.skip(!process.env.E2E_REAL, 'Đặt E2E_REAL=1 khi BE (bản giả AI và thanh toán) và Mailpit đang chạy');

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

async function newLearner(page, request, trackLearner, prefix) {
  const email = `${prefix}-${Date.now()}@test.local`;
  const password = `Hoc${Date.now()}tu`;
  await page.goto('/dang-nhap');
  const created = await api(page, 'POST', '/auth/register', { tenHienThi: 'Người thử E2E', email, password, acceptTerms: true, muiGio: 'Asia/Ho_Chi_Minh' });
  expect(created.status).toBe(201);
  trackLearner({ email, password });
  const token = await verificationToken(request, email);
  await page.goto(`/xac-thuc-email?token=${token}`);
  await expect(page.locator('h1')).toHaveText('Email đã được xác thực', { timeout: 30000 });
  await login(page, email, password);
  const settings = await api(page, 'GET', '/me/learning-settings');
  const saved = await api(page, 'PUT', '/me/learning-settings', { mucTieu: 'GIAO_TIEP', trinhDo: 'CO_BAN', chuDeIds: [], phutMoiNgay: 10, tuMoiMoiNgay: 10, version: settings.body.version });
  expect(saved.status).toBe(200);
  return { email, password };
}

async function createDeck(page, words = []) {
  const deck = await api(page, 'POST', '/decks', { ten: `Bộ thẻ kiểm thử ${Date.now()}`, trinhDo: 'CO_BAN', quyenTruyCap: 'RIENG_TU' });
  expect(deck.status).toBe(201);
  for (const [tu, nghiaVi] of words) {
    const card = await api(page, 'POST', `/decks/${deck.body.id}/cards`, { tu, nghiaVi });
    expect(card.status).toBe(201);
  }
  return deck.body.id;
}

test('Excel: preview valid and invalid rows, import and download the deck', async ({ page, request, trackLearner }) => {
  await newLearner(page, request, trackLearner, 'e2e-excel');
  const deckId = await createDeck(page);
  await page.goto(`/bo-the/${deckId}/nhap-excel`);
  await expect(page.getByRole('heading', { name: 'Nhập thẻ từ tệp Excel' })).toBeVisible();

  await page.locator('input[type="file"]').setInputFiles({
    name: 'tu-vung.xlsx',
    mimeType: XLSX_TYPE,
    buffer: Buffer.from(buildXlsx([['tu', 'nghiaVi'], ['lantern', 'đèn lồng'], ['empty meaning', '']])),
  });
  await page.getByRole('button', { name: 'Xem trước tệp' }).click();
  await expect(page.getByText('1 hợp lệ', { exact: true })).toBeVisible();
  await expect(page.getByText('1 lỗi', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Nhập 1 dòng đã chọn' }).click();
  await expect(page.getByRole('heading', { name: 'Đã nhập thẻ' })).toBeVisible();
  await expect(page.locator('#created')).toHaveText('1');
  await page.getByRole('link', { name: 'Mở bộ thẻ' }).click();
  await expect(page.getByText('lantern', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('empty meaning', { exact: true })).toHaveCount(0);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Xuất Excel' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(`deck-${deckId}.xlsx`);
  expect(await xlsxHeaders(readFileSync(await download.path()))).toEqual(expect.arrayContaining(['tu', 'nghiaVi']));
});

test('practice: answer a meaning quiz and read the graded result', async ({ page, request, trackLearner }) => {
  await newLearner(page, request, trackLearner, 'e2e-practice');
  const deckId = await createDeck(page, [
    ['lantern', 'đèn lồng'], ['harbor', 'bến cảng'], ['garden', 'khu vườn'],
    ['pencil', 'bút chì'], ['window', 'cửa sổ'], ['bridge', 'cây cầu'],
  ]);
  const before = (await api(page, 'GET', '/practice/history?size=1')).body.totalElements;

  await page.goto(`/luyen-tap?loaiBai=CHON_NGHIA&boTheId=${deckId}`);
  await page.getByRole('button', { name: 'Làm bài', exact: true }).click();
  await page.waitForURL(/luyen-tap-lam-bai\?id=\d+/);
  await expect(page.getByRole('status', { name: 'Đang tải bài' })).toHaveCount(0, { timeout: 30000 });

  const questions = page.getByRole('radiogroup', { name: /^Câu/ });
  const total = await questions.count();
  expect(total).toBeGreaterThan(0);
  for (let i = 0; i < total; i += 1) {
    const question = questions.nth(i);
    await question.locator('label').first().click();
    await expect(question.getByRole('radio').first()).toBeChecked();
  }
  await expect(page.getByRole('progressbar', { name: 'Số câu đã trả lời' })).toHaveAttribute('aria-valuenow', String(total));
  await page.getByRole('button', { name: 'Nộp bài', exact: true }).click();

  await page.waitForURL(/luyen-tap-ket-qua\?id=\d+/);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.getByText(new RegExp(`/\\s*${total}`)).first()).toBeVisible();
  const after = (await api(page, 'GET', '/practice/history?size=1')).body.totalElements;
  expect(after).toBe(before + 1);
});

test('practice matching: each meaning is unique after changes and draft reload', async ({ page, request, trackLearner }, testInfo) => {
  await newLearner(page, request, trackLearner, 'e2e-matching');
  const deckId = await createDeck(page, [
    ['jog', 'đi chạy bộ'], ['harbor', 'bến cảng'], ['garden', 'khu vườn'],
    ['pencil', 'bút chì'], ['window', 'cửa sổ'],
  ]);
  const created = await api(page, 'POST', '/practice/sessions', { loaiBai: 'GHEP_TU', soCau: 5, boTheId: deckId });
  expect(created.status).toBe(201);
  const { id, cauHoi: [question] } = created.body;
  const { cotTrai, cotPhai } = question.deBai;
  const jog = cotPhai.find(option => option.noiDung === 'đi chạy bộ').id;
  const other = cotPhai.find(option => option.id !== jog).id;
  const draftKey = 'practice-answers:' + id;
  const rows = page.locator('main form select');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/luyen-tap-lam-bai?id=' + id);
  await expect(rows).toHaveCount(5);
  await rows.first().selectOption(jog);
  await expect(rows.first().locator('option[value="' + jog + '"]')).toBeEnabled();
  for (let index = 1; index < 5; index += 1) {
    await expect(rows.nth(index).locator('option[value="' + jog + '"]')).toBeDisabled();
  }
  await rows.nth(1).press('ArrowDown');
  await expect(rows.nth(1)).not.toHaveValue('');
  await expect(rows.nth(1)).not.toHaveValue(jog);
  await rows.nth(1).selectOption('');
  await rows.first().selectOption(other);
  await expect(rows.nth(1).locator('option[value="' + jog + '"]')).toBeEnabled();
  await rows.first().selectOption('');
  await expect(rows.nth(1).locator('option[value="' + other + '"]')).toBeEnabled();
  await expect.poll(() => page.evaluate(key => JSON.parse(sessionStorage.getItem(key)), draftKey))
    .toEqual({ [question.id]: {} });

  await page.evaluate(({ key, questionId, first, second, meaning }) => {
    sessionStorage.setItem(key, JSON.stringify({ [questionId]: { [second]: meaning, [first]: meaning } }));
  }, { key: draftKey, questionId: question.id, first: cotTrai[0].id, second: cotTrai[1].id, meaning: jog });
  await page.reload();
  await expect(rows.first()).toHaveValue(jog);
  await expect(rows.nth(1)).toHaveValue('');
  await expect.poll(() => page.evaluate(key => JSON.parse(sessionStorage.getItem(key)), draftKey))
    .toEqual({ [question.id]: { [cotTrai[0].id]: jog } });

  for (const theme of ['light', 'dark']) {
    await page.evaluate(theme => {
      localStorage.setItem('vocab:theme', theme);
      document.documentElement.dataset.theme = theme;
    }, theme);
    for (const width of [390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.screenshot({ path: testInfo.outputPath(theme + '-' + width + '.png') });
    }
  }

  const remaining = cotPhai.filter(option => option.id !== jog);
  for (const [index, option] of remaining.entries()) {
    await rows.nth(index + 1).selectOption(option.id);
  }
  const submission = page.waitForResponse(response =>
    response.request().method() === 'POST' && response.url().endsWith('/practice/sessions/' + id + '/submissions'));
  await page.getByRole('button', { name: 'Nộp bài', exact: true }).press('Enter');
  expect((await submission).status()).toBe(201);
  await expect(page).toHaveURL(/luyen-tap-ket-qua\?id=\d+/);
});

test('statistics: overview matches the API and switches range and table view', async ({ page, request, trackLearner }) => {
  await newLearner(page, request, trackLearner, 'e2e-statistics');
  await upgradeToPro(page);
  const deckId = await createDeck(page, [['lantern', 'đèn lồng']]);
  const session = await api(page, 'POST', '/learning/sessions', { boTheId: deckId, chieuHoc: 'EN_VI', quyThoiGian: 5, hocTuDo: true });
  expect(session.status).toBe(201);
  const item = session.body.hangDoi[0];
  const review = await api(page, 'POST', `/learning/sessions/${session.body.id}/reviews`, {
    clientEventId: `stats-${session.body.id}`, theId: item.theId, chieuHoc: 'EN_VI',
    danhGia: 'NHO', expectedVersion: item.tienDo?.version ?? 0, thoiGianTraLoiMs: 1200,
  });
  expect(review.status).toBe(201);
  const finished = await api(page, 'POST', `/learning/sessions/${session.body.id}/finish`);
  expect(finished.status).toBe(200);

  await page.goto('/thong-ke');
  await expect(page.getByRole('heading', { level: 1, name: 'Thống kê học tập' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Tổng quan/ })).toBeVisible();

  const overviewResponse = page.waitForResponse(response => {
    const url = new URL(response.url());
    if (url.pathname !== '/api/v1/statistics/overview') return false;
    const from = Date.parse(url.searchParams.get('tuNgay'));
    const to = Date.parse(url.searchParams.get('denNgay'));
    return (to - from) / 86400000 === 29;
  });
  await page.getByRole('radio', { name: '30 ngày' }).check({ force: true });
  const response = await overviewResponse;
  expect(response.ok()).toBe(true);
  const overview = await response.json();
  expect(overview.theoNgay).toHaveLength(30);
  expect(overview.soLuotOn).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Xem dạng bảng' }).click();
  await expect(page.locator('#table-box tbody tr')).toHaveCount(30);
});

async function upgradeToPro(page) {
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
}

test('payment: a free learner upgrades to Pro through the mock gateway', async ({ page, request, trackLearner }) => {
  test.setTimeout(120000);
  await newLearner(page, request, trackLearner, 'e2e-pay');
  await upgradeToPro(page);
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
