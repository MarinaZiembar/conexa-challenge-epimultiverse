import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../../../test/msw/server';
import { createQueryWrapper } from '../../../test/render-with-query';
import { useCharacters } from './use-characters';

describe('useCharacters', () => {
  it('loads a page of characters', async () => {
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useCharacters({ page: 1 }), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.characters).toHaveLength(2);
  });

  it('prefetches the next page', async () => {
    const { client, Wrapper } = createQueryWrapper();
    renderHook(() => useCharacters({ page: 1 }), { wrapper: Wrapper });

    await waitFor(() => expect(client.getQueryData(['characters', 2, '', 'all'])).toBeDefined());
  });

  it('keeps the previous page while the next one loads', async () => {
    const { Wrapper } = createQueryWrapper();
    const { result, rerender } = renderHook(({ page }) => useCharacters({ page }), {
      wrapper: Wrapper,
      initialProps: { page: 1 },
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    rerender({ page: 3 });
    expect(result.current.data?.characters[0]?.id).toBe(11);
    await waitFor(() => expect(result.current.data?.characters[0]?.id).toBe(31));
  });

  it('does not prefetch using the page count of the previous search (regression)', async () => {
    const requested: string[] = [];
    server.events.on('request:start', ({ request }) => {
      requested.push(new URL(request.url).search);
    });
    const { Wrapper } = createQueryWrapper();
    const { result, rerender } = renderHook(({ name }) => useCharacters({ page: 1, name }), {
      wrapper: Wrapper,
      initialProps: { name: '' },
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    requested.length = 0;

    rerender({ name: 'rick' });
    expect(result.current.isPlaceholderData).toBe(true);
    expect(requested.filter((search) => search.includes('page=2'))).toEqual([]);
    await waitFor(() => expect(result.current.isPlaceholderData).toBe(false));
    server.events.removeAllListeners();
  });

  it('exposes the error when the request fails', async () => {
    server.use(
      http.get(
        'https://rickandmortyapi.com/api/character',
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useCharacters({ page: 1 }), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({ status: 500 });
  });

  it('keeps a separate cache entry for each search', async () => {
    const { client, Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useCharacters({ page: 1, name: ' 12 ', status: 'dead' }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.characters.map((character) => character.name)).toEqual([
      'Character 12',
    ]);
    expect(result.current.data?.characters[0]?.status).toBe('dead');
    expect(client.getQueryData(['characters', 1, '12', 'dead'])).toBeDefined();
  });
});
