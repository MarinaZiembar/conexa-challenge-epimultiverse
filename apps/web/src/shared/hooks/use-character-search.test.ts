import { act, renderHook } from '@testing-library/react';
import { useCharacterSearch } from './use-character-search';

describe('useCharacterSearch', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('goes back to page 1 when the filters change and clears them', () => {
    const { result } = renderHook(() => useCharacterSearch());

    act(() => result.current.setPage(3));
    act(() => result.current.setName('  rick '));
    expect(result.current.page).toBe(1);
    expect(result.current.hasFilters).toBe(false);

    act(() => jest.advanceTimersByTime(300));
    expect(result.current.query).toEqual({ page: 1, name: 'rick', status: undefined });
    expect(result.current.hasFilters).toBe(true);

    act(() => result.current.setPage(2));
    act(() => result.current.setStatus('dead'));
    expect(result.current.query).toEqual({ page: 1, name: 'rick', status: 'dead' });

    act(() => result.current.clear());
    act(() => jest.advanceTimersByTime(300));
    expect(result.current).toMatchObject({
      name: '',
      status: undefined,
      page: 1,
      hasFilters: false,
    });
  });
});
