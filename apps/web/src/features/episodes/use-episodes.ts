import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { episodesApi } from './episodes.api';

export function uniqueSortedIds(ids: number[]) {
  return [...new Set(ids)].sort((a, b) => a - b);
}

export function useEpisodes(ids: number[]) {
  const key = uniqueSortedIds(ids).join(',');
  const sortedIds = useMemo(() => (key ? key.split(',').map(Number) : []), [key]);

  return useQuery({
    queryKey: ['episodes', key],
    queryFn: ({ signal }) => episodesApi.fetchByIds(sortedIds, signal),
    enabled: sortedIds.length > 0,
  });
}
