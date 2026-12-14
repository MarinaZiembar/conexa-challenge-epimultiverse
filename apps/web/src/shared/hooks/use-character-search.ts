import { useState } from 'react';
import { useDebouncedValue } from './use-debounced-value';
import type { CharacterStatus } from '@/features/characters';

export function useCharacterSearch() {
  const [name, setNameState] = useState('');
  const [status, setStatusState] = useState<CharacterStatus | undefined>();
  const [page, setPage] = useState(1);
  const debouncedName = useDebouncedValue(name).trim();

  const setName = (next: string) => {
    setNameState(next);
    setPage(1);
  };

  const setStatus = (next?: CharacterStatus) => {
    setStatusState(next);
    setPage(1);
  };

  const clear = () => {
    setNameState('');
    setStatusState(undefined);
    setPage(1);
  };

  return {
    name,
    status,
    page,
    setName,
    setStatus,
    setPage,
    clear,
    query: { page, name: debouncedName, status },
    hasFilters: debouncedName !== '' || status !== undefined,
  };
}
