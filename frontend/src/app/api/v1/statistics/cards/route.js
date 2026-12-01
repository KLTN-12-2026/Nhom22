import { NextResponse } from 'next/server';
import { backendJson, proxyOrMock } from '@/app/api/v1/_mock/backend';

const DAY = 86400000;

async function cards(req) {
  const params = req.nextUrl.searchParams;
  const soNgay = Math.min(30, Math.max(1, Number(params.get('soNgay')) || 7));
  const [me, today] = await Promise.all([backendJson(req, '/api/v1/me'), backendJson(req, '/api/v1/learning/today')]);
  const forecast = today?.duBaoOn || [];
  const duBao = Array.from({ length: soNgay }, (_, i) => {
    const ngay = new Date(Date.now() + (i + 1) * DAY).toISOString().slice(0, 10);
    return { ngay, soCanOn: forecast.find(d => d.ngay === ngay)?.soCanOn || 0 };
  });
  return NextResponse.json({
    muiGio: me?.muiGio || 'Asia/Ho_Chi_Minh',
    boTheId: params.get('boTheId') || null,
    tongThe: 0,
    nguongThuocLau: 21,
    theoTrangThai: { moi: 0, dangHoc: 0, hocLai: 0, onTap: 0, thuocLau: 0, tamNgung: 0 },
    quaHan: today?.soQuaHan || 0,
    denHanHomNay: today?.soDenHan || 0,
    duBao,
    tuHayQuen: []
  });
}

export async function GET(req) {
  return proxyOrMock(req, '/api/v1/statistics/cards', () => cards(req));
}
