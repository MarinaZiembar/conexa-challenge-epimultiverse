import { renderHook, waitFor } from '@testing-library/react';
import { server } from '../../../test/msw/server';
import { createQueryWrapper } from '../../../test/render-with-query';
import { uniqueSortedIds, useEpisodes } from './use-episodes';

describe('uniqueSortedIds', () => {
  it('removes duplicates and sorts the ids', () => {
    expect(uniqueSortedIds([3, 1, 3, 2, 1])).toEqual([1, 2, 3]);
  });
});

describe('useEpisodes', () => {
  afterEach(() => server.events.removeAllListeners());

  it('does not fetch without ids', () => {
    const handler = jest.fn();
    server.events.on('request:start', handler);
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useEpisodes([]), { wrapper: Wrapper });

    expect(result.current.fetchStatus).toBe('idle');
    expect(handler).not.toHaveBeenCalled();
  });

  it('fetches the episodes of both characters in one request', async () => {
    const requests: string[] = [];
    server.events.on('request:start', ({ request }) => requests.push(request.url));
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useEpisodes([3, 1, 2, 1]), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.map((episode) => episode.id)).toEqual([1, 2, 3]);
    expect(requests).toEqual(['https://rickandmortyapi.com/api/episode/1,2,3']);
  });

  it('shares the cache when the same ids arrive in another order', async () => {
    const { client, Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useEpisodes([2, 1]), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(client.getQueryData(['episodes', '1,2'])).toHaveLength(2);
  });
});
