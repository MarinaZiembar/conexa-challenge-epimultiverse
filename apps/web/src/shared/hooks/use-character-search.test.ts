import { act, renderHook } from '@testing-library/react';
import { MIN_SEARCH_LENGTH, searchTerm, useCharacterSearch } from './use-character-search';

describe('searchTerm', () => {
  it.each([
    ['', ''],
    ['    ', ''],
    ['ri', ''],
    ['  ri  ', ''],
    ['ric', 'ric'],
    ['  rick  ', 'rick'],
    ['r i', 'r i'],
  ])('"%s" → "%s"', (text, expected) => {
    expect(searchTerm(text)).toBe(expected);
  });

  it('needs at least 3 characters', () => {
    expect(MIN_SEARCH_LENGTH).toBe(3);
  });
});

describe('useCharacterSearch', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const setup = () => renderHook(() => useCharacterSearch());

  it('searches 300 ms after the third character', () => {
    const { result } = setup();

    act(() => result.current.setName('ri'));
    act(() => jest.advanceTimersByTime(300));
    expect(result.current.query.name).toBe('');
    expect(result.current.isTooShort).toBe(true);

    act(() => result.current.setName('ric'));
    act(() => jest.advanceTimersByTime(299));
    expect(result.current.query.name).toBe('');

    act(() => jest.advanceTimersByTime(1));
    expect(result.current.query).toEqual({ page: 1, name: 'ric', status: undefined });
    expect(result.current.hasFilters).toBe(true);
    expect(result.current.isTooShort).toBe(false);
  });

  it('never searches for spaces', () => {
    const { result } = setup();

    act(() => result.current.setName('     '));
    act(() => jest.advanceTimersByTime(300));

    expect(result.current.query.name).toBe('');
    expect(result.current.hasFilters).toBe(false);
    expect(result.current.isTooShort).toBe(false);
  });

  it('goes back to page 1 only when the search changes', () => {
    const { result } = setup();

    act(() => result.current.setPage(3));
    act(() => result.current.setName('ri  '));
    act(() => jest.advanceTimersByTime(300));
    expect(result.current.page).toBe(3);

    act(() => result.current.setName('rick'));
    act(() => jest.advanceTimersByTime(300));
    expect(result.current.page).toBe(1);

    act(() => result.current.setPage(2));
    act(() => result.current.setName('rick   '));
    act(() => jest.advanceTimersByTime(300));
    expect(result.current.page).toBe(2);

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
