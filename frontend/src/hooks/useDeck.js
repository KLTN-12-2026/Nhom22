import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';

export function useDeck(id, { enabled = true } = {}) {
  return useQuery({
    queryKey: ['deck', id],
    queryFn: ({ signal }) => apiFetch(`/api/v1/decks/${id}`, { signal }),
    enabled: !!id && enabled,
    staleTime: 5 * 60 * 1000,
  });
}
