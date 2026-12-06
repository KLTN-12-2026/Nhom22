import { useQuery } from '@tanstack/react-query';
import { fetchAllPages } from '@/lib/fetch-all-pages';

export function useTags() {
  return useQuery({
    queryKey: ['public-tags'],
    queryFn: () => fetchAllPages('/api/v1/public/tags'),
    staleTime: 60 * 60 * 1000,
  });
}

export function tagNamesOf(card, tags = []) {
  return (card.nhanIds || []).map(tagId => tags.find(tag => tag.id === tagId)?.ten).filter(Boolean);
}
