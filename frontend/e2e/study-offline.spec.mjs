import { expect, test } from '@playwright/test';

const card = (id, tu, nghiaVi) => ({
  theId: id, thuTu: Number(id), trangThai: 'CHUA_TRA_LOI', tienDo: null,
  duKien: { QUEN: 60, KHO: 300, NHO: 600, DE: 345600 },
  the: { id, boTheId: '1', tu, nghiaVi, tuLoai: 'n.', viDuEn: `A ${tu}.`, dichVi: null, viDuThem: [{ viDuEn: `Another ${tu}.`, dichVi: 'Câu thêm' }] },
});

test('a whole session can be graded offline and is sent in order', async ({ page, context }) => {
  const sent = [];
  let finished = false;
  let offline = false;
  const session = {
    id: '9', boTheTen: 'Bộ thử', chieuHoc: 'VI_EN', quyThoiGian: 10, trangThai: 'DANG_HOC',
    hetGioAt: new Date(Date.now() + 600000).toISOString(),
    hangDoi: [card('1', 'apple', 'quả táo'), card('2', 'bridge', 'cây cầu'), card('3', 'candle', 'cây nến')],
  };
  await page.route('**/api/v1/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (offline) return route.abort('internetdisconnected');
    if (path.endsWith('/session/profile')) return route.fulfill({ json: { id: '1', tenHienThi: 'Người thử', email: 'e2e@test.local', vaiTro: ['USER'], daHoanTatKhoiDau: true, muiGio: 'Asia/Ho_Chi_Minh' } });
    if (path.endsWith('/csrf')) return route.fulfill({ json: { headerName: 'X-XSRF-TOKEN', token: 't' } });
    if (path.endsWith('/sessions/9/reviews')) {
      const body = request.postDataJSON();
      sent.push(body);
      return route.fulfill({ status: 201, json: { ...body, laiTrongPhien: false, truoc: null, tienDo: { trangThai: 'DANG_HOC', hanOnAt: new Date(Date.now() + 1200000).toISOString(), version: 1 }, duKien: {} } });
    }
    if (path.endsWith('/sessions/9/finish')) { finished = true; return route.fulfill({ json: { id: '9', tuCanLuyen: [], lichTiepTheo: [], theoDanhGia: {} } }); }
    if (path.endsWith('/sessions/9')) return route.fulfill({ json: session });
    return route.fulfill({ status: 404, json: { code: 'NOT_FOUND', message: 'Không có' } });
  });

  const answer = async (word, rating) => {
    await page.getByLabel('Từ tiếng Anh').fill(word);
    await page.getByRole('button', { name: 'Kiểm tra' }).click();
    await page.getByRole('button', { name: rating }).click();
  };

  await page.goto('/hoc-phien?id=9');
  await page.getByLabel('Từ tiếng Anh').fill('appel');
  await page.getByRole('button', { name: 'Kiểm tra' }).click();
  await expect(page.getByText('Another apple.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Nhớ/ })).toBeDisabled();
  await page.getByRole('button', { name: /Quên/ }).click();
  await expect(page.getByText('cây cầu', { exact: true })).toBeVisible();
  expect(sent).toHaveLength(1);

  offline = true;
  await context.setOffline(true);
  await answer('bridge', /Nhớ/);
  await expect(page.getByText('cây nến', { exact: true })).toBeVisible();
  await answer('candle', /Dễ/);
  await expect(page.getByText('Đã chấm hết thẻ, đang chờ mạng để gửi kết quả')).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(finished).toBe(false);

  offline = false;
  await context.setOffline(false);
  await expect.poll(() => finished, { timeout: 20000 }).toBe(true);
  expect(sent.map(body => [body.theId, body.danhGia, body.cauTraLoi])).toEqual([['1', 'QUEN', 'appel'], ['2', 'NHO', 'bridge'], ['3', 'DE', 'candle']]);
});

test('results left behind are sent from another page and a refusal is shown', async ({ page }) => {
  const sent = [];
  let down = true;
  const session = {
    id: '9', boTheTen: 'Bộ thử', chieuHoc: 'VI_EN', quyThoiGian: 10, trangThai: 'DANG_HOC',
    hetGioAt: new Date(Date.now() + 600000).toISOString(),
    hangDoi: [card('1', 'apple', 'quả táo'), card('2', 'bridge', 'cây cầu')],
  };
  await page.route('**/api/v1/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/session/profile')) return route.fulfill({ json: { id: '1', tenHienThi: 'Người thử', email: 'e2e@test.local', vaiTro: ['USER'], daHoanTatKhoiDau: true, muiGio: 'Asia/Ho_Chi_Minh' } });
    if (path.endsWith('/csrf')) return route.fulfill({ json: { headerName: 'X-XSRF-TOKEN', token: 't' } });
    if (path.endsWith('/sessions/9/reviews')) {
      if (down) return route.abort('internetdisconnected');
      sent.push(request.postDataJSON());
      return route.fulfill({ status: 409, json: { code: 'CONFLICT', message: 'Phiên học đã kết thúc' } });
    }
    if (path.endsWith('/sessions/9')) return route.fulfill({ json: session });
    return route.fulfill({ status: 404, json: { code: 'NOT_FOUND', message: 'Không có' } });
  });

  await page.goto('/hoc-phien?id=9');
  await page.getByLabel('Từ tiếng Anh').fill('apple');
  await page.getByRole('button', { name: 'Kiểm tra' }).click();
  await page.getByRole('button', { name: /Nhớ/ }).click();
  await expect(page.getByText('cây cầu', { exact: true })).toBeVisible();

  await page.goto('/so-tay');
  await expect(page.getByText('1 kết quả chấm đang giữ trên máy')).toBeVisible();
  down = false;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.getByText('1 kết quả chấm lúc mất mạng không được máy chủ nhận')).toBeVisible();
  expect(sent.map(body => body.theId)).toEqual(['1']);
  expect(await page.evaluate(() => localStorage.getItem('vl-pending-review-9'))).toBe(null);
});
