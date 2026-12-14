import { http, HttpResponse } from 'msw';
import { server } from '../../../test/msw/server';
import { episodesApi } from './episodes.api';

describe('episodesApi.fetchByIds', () => {
  it('requests all the ids in a single batch call', async () => {
    const requests: string[] = [];
    server.events.on('request:start', ({ request }) => requests.push(request.url));

    const episodes = await episodesApi.fetchByIds([1, 2, 3]);

    expect(episodes.map((episode) => episode.id)).toEqual([1, 2, 3]);
    expect(requests).toEqual(['https://rickandmortyapi.com/api/episode/1,2,3']);
    server.events.removeAllListeners();
  });

  it('returns a list when the API answers a single object', async () => {
    const episodes = await episodesApi.fetchByIds([7]);
    expect(episodes).toHaveLength(1);
    expect(episodes[0]?.code).toBe('S01E07');
  });

  it('does not call the API without ids', async () => {
    const handler = jest.fn();
    server.events.on('request:start', handler);

    await expect(episodesApi.fetchByIds([])).resolves.toEqual([]);
    expect(handler).not.toHaveBeenCalled();
    server.events.removeAllListeners();
  });

  it('throws on server errors', async () => {
    server.use(
      http.get(
        'https://rickandmortyapi.com/api/episode/:ids',
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    await expect(episodesApi.fetchByIds([1])).rejects.toMatchObject({ status: 500 });
  });
});
