import { useQuery } from '@tanstack/react-query';
import { ApiError, apiFetch } from '@/lib/api-client';
import { readSessionHint, writeSessionHint } from '@/lib/session-hint';

export async function loadMe() {
  if (readSessionHint() === 'no') throw new ApiError(401, { code: 'UNAUTHENTICATED', message: 'Bạn chưa đăng nhập.' });
  try {
    const me = await apiFetch('/api/v1/me');
    writeSessionHint('yes');
    return me;
  } catch (error) {
    if (error?.status === 401) writeSessionHint('no');
    throw error;
  }
}

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: loadMe,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 401
  });
}
