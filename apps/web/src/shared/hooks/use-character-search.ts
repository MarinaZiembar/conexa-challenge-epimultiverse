import { useState } from 'react';
import { useDebouncedValue } from './use-debounced-value';
import type { CharacterStatus } from '@/features/characters';

export const MIN_SEARCH_LENGTH = 3;

export function searchTerm(text: string) {
  const trimmed = text.trim();
  return trimmed.length >= MIN_SEARCH_LENGTH ? trimmed : '';
}

export function useCharacterSearch() {
  const [name, setName] = useState('');
  const [status, setStatus] = useState<CharacterStatus | undefined>();
  const [paging, setPaging] = useState({ key: '', page: 1 });
  const term = searchTerm(useDebouncedValue(name));
  const key = `${term}|${status ?? ''}`;
  const page = paging.key === key ? paging.page : 1;
  const trimmedLength = name.trim().length;

  const clear = () => {
    setName('');
    setStatus(undefined);
  };

  return {
    name,
    status,
    page,
    setName,
    setStatus,
    setPage: (next: number) => setPaging({ key, page: next }),
    clear,
    query: { page, name: term, status },
    hasFilters: term !== '' || status !== undefined,
    isTooShort: trimmedLength > 0 && trimmedLength < MIN_SEARCH_LENGTH,
  };
}
