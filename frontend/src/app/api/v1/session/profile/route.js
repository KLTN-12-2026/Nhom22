import { NextResponse } from 'next/server';
import { callBackend, jsonError, relay } from '../../_mock/backend';

export async function GET(request) {
  if (!request.cookies.has('SESSION')) {
    return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  }

  try {
    const upstream = await callBackend(request, '/api/v1/me');
    const response = upstream.status === 401
      ? relay(upstream, null, 204)
      : relay(upstream, await upstream.text());
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch {
    return jsonError(502, 'SERVICE_UNAVAILABLE', 'Không kết nối được máy chủ. Vui lòng thử lại.');
  }
}
