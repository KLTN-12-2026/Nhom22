import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { readSessionHint, writeSessionHint } from '@/lib/session-hint';

export async function loadMe() {
  if (readSessionHint() === 'no') return null;
  const me = await apiFetch('/api/v1/session/profile');
  writeSessionHint(me ? 'yes' : 'no');
  return me;
}

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: loadMe,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry on 401
  });
}
