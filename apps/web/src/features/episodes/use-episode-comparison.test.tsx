import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { makeCharacter } from '../../../test/make-character';
import { server } from '../../../test/msw/server';
import { createQueryWrapper } from '../../../test/render-with-query';
import { getComparisonStatus, useEpisodeComparison } from './use-episode-comparison';
import { useSelectionStore } from '@/store/selection.store';

const EPISODE_URL = 'https://rickandmortyapi.com/api/episode/:ids';

const ids = (episodes: { id: number }[]) => episodes.map((episode) => episode.id);

const renderComparison = () => {
  const { Wrapper } = createQueryWrapper();
  return renderHook(() => useEpisodeComparison(), { wrapper: Wrapper });
};

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

afterEach(() => server.events.removeAllListeners());

describe('getComparisonStatus', () => {
  const base = {
    hasCharacter: true,
    hasIds: true,
    isError: false,
    isPending: false,
    isPaused: false,
  };

  it.each([
    [{ ...base, hasCharacter: false }, 'idle'],
    [{ ...base, hasIds: false, isPending: true }, 'success'],
    [{ ...base, isError: true }, 'error'],
    [{ ...base, isPending: true }, 'loading'],
    [{ ...base, isPending: true, isPaused: true }, 'offline'],
    [{ ...base, isPaused: true }, 'success'],
    [base, 'success'],
  ] as const)('%o → %s', (input, expected) => {
    expect(getComparisonStatus(input)).toBe(expected);
  });
});

describe('useEpisodeComparison', () => {
  it('is idle and does not fetch without characters', () => {
    const handler = jest.fn();
    server.events.on('request:start', handler);

    const { result } = renderComparison();

    expect(result.current).toMatchObject({
      status: 'idle',
      bothSelected: false,
      allA: [],
      shared: [],
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it('loads only the episodes of #1 while #2 is missing', async () => {
    const requests: string[] = [];
    server.events.on('request:start', ({ request }) => requests.push(request.url));
    act(() => useSelectionStore.getState().select(1, makeCharacter(1, [2, 1])));

    const { result } = renderComparison();

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.bothSelected).toBe(false);
    expect(ids(result.current.allA)).toEqual([1, 2]);
    expect(result.current.allB).toEqual([]);
    expect(result.current.shared).toEqual([]);
    expect(requests).toEqual(['https://rickandmortyapi.com/api/episode/1,2']);
  });

  it('returns the three lists with the episode data from a single request', async () => {
    const requests: string[] = [];
    server.events.on('request:start', ({ request }) => requests.push(request.url));
    act(() => useSelectionStore.getState().select(1, makeCharacter(1, [3, 1, 2])));
    act(() => useSelectionStore.getState().select(2, makeCharacter(2, [4, 2, 3])));

    const { result } = renderComparison();
    expect(result.current.status).toBe('loading');

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(ids(result.current.onlyA)).toEqual([1]);
    expect(ids(result.current.shared)).toEqual([2, 3]);
    expect(ids(result.current.onlyB)).toEqual([4]);
    expect(ids(result.current.allA)).toEqual([1, 2, 3]);
    expect(ids(result.current.allB)).toEqual([2, 3, 4]);
    expect(result.current.bothSelected).toBe(true);
    expect(result.current.shared[0]).toEqual({
      id: 2,
      name: expect.any(String),
      code: 'S01E02',
      airDate: expect.any(String),
    });
    expect(requests).toEqual(['https://rickandmortyapi.com/api/episode/1,2,3,4']);
  });

  it('shares every episode when both slots have characters with the same episodes', async () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(1, [1, 2])));
    act(() => useSelectionStore.getState().select(2, makeCharacter(2, [1, 2])));

    const { result } = renderComparison();

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(ids(result.current.shared)).toEqual([1, 2]);
    expect(result.current.onlyA).toEqual([]);
    expect(result.current.onlyB).toEqual([]);
  });

  it('skips episodes the API did not return', async () => {
    server.use(http.get(EPISODE_URL, () => HttpResponse.json([]), { once: true }));
    act(() => useSelectionStore.getState().select(1, makeCharacter(1, [1])));
    act(() => useSelectionStore.getState().select(2, makeCharacter(2, [2])));

    const { result } = renderComparison();

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.onlyA).toEqual([]);
  });

  it('reports errors and can retry', async () => {
    server.use(
      http.get(EPISODE_URL, () => new HttpResponse(null, { status: 500 }), { once: true }),
    );
    act(() => useSelectionStore.getState().select(1, makeCharacter(1, [1])));
    act(() => useSelectionStore.getState().select(2, makeCharacter(2, [1])));

    const { result } = renderComparison();

    await waitFor(() => expect(result.current.status).toBe('error'));
    act(() => result.current.refetch());
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(ids(result.current.shared)).toEqual([1]);
  });

  it('recalculates when a character changes', async () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(1, [1, 2])));
    act(() => useSelectionStore.getState().select(2, makeCharacter(2, [2])));
    const { result } = renderComparison();
    await waitFor(() => expect(result.current.status).toBe('success'));

    act(() => useSelectionStore.getState().select(2, makeCharacter(3, [1, 5])));

    await waitFor(() => expect(ids(result.current.onlyB)).toEqual([5]));
    expect(ids(result.current.shared)).toEqual([1]);
    expect(ids(result.current.onlyA)).toEqual([2]);
  });
});
