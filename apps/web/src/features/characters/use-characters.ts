import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { charactersApi, type CharactersQuery } from './characters.api';

export function charactersQueryOptions({ page, name = '' }: CharactersQuery) {
  return {
    queryKey: ['characters', page, name] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) => charactersApi.getPage({ page, name }, signal),
  };
}

export function useCharacters({ page, name = '' }: CharactersQuery) {
  const queryClient = useQueryClient();
  const query = useQuery({
    ...charactersQueryOptions({ page, name }),
    placeholderData: keepPreviousData,
  });
  const totalPages = query.data?.totalPages ?? 0;

  useEffect(() => {
    if (page < totalPages) {
      void queryClient.prefetchQuery(charactersQueryOptions({ page: page + 1, name }));
    }
  }, [queryClient, page, name, totalPages]);

  return query;
}
