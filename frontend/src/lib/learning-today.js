import { apiFetch } from '@/lib/api-client';

export function learningTodayQuery(search = '') {
  return {
    queryKey: search ? ['learning-today', search] : ['learning-today'],
    queryFn: () => apiFetch(`/api/v1/learning/today${search ? `?${search}` : ''}`),
    staleTime: 60000,
  };
}
