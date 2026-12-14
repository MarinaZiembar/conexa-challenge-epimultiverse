import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { charactersApi, type CharactersQuery } from './characters.api';

export function charactersQueryOptions({ page, name = '', status }: CharactersQuery) {
  const filters = { name: name.trim(), status };

  return {
    queryKey: ['characters', page, filters.name, filters.status ?? 'all'] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      charactersApi.getPage({ page, ...filters }, signal),
  };
}

export function useCharacters({ page, name = '', status }: CharactersQuery) {
  const queryClient = useQueryClient();
  const query = useQuery({
    ...charactersQueryOptions({ page, name, status }),
    placeholderData: keepPreviousData,
  });
  const totalPages = query.isPlaceholderData ? 0 : (query.data?.totalPages ?? 0);

  useEffect(() => {
    if (page < totalPages) {
      void queryClient.prefetchQuery(charactersQueryOptions({ page: page + 1, name, status }));
    }
  }, [queryClient, page, name, status, totalPages]);

  return query;
}
