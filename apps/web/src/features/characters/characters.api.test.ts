import { http, HttpResponse } from 'msw';
import { server } from '../../../test/msw/server';
import { charactersApi } from './characters.api';

describe('charactersApi.getPage', () => {
  it('returns the characters of the requested page with pagination info', async () => {
    const page = await charactersApi.getPage({ page: 2 });
    expect(page.totalPages).toBe(3);
    expect(page.totalCount).toBe(6);
    expect(page.characters.map((character) => character.id)).toEqual([21, 22]);
  });

  it('sends the name filter to the API', async () => {
    let requested = '';
    server.use(
      http.get('https://rickandmortyapi.com/api/character', ({ request }) => {
        requested = request.url;
        return HttpResponse.json({
          info: { count: 0, pages: 0, next: null, prev: null },
          results: [],
        });
      }),
    );
    await charactersApi.getPage({ page: 1, name: 'rick' });
    expect(new URL(requested).searchParams.get('name')).toBe('rick');

    await charactersApi.getPage({ page: 2, name: '  morty ', status: 'dead' });
    const params = new URL(requested).searchParams;
    expect(Object.fromEntries(params)).toEqual({ page: '2', name: 'morty', status: 'dead' });

    await charactersApi.getPage({ page: 1, name: '   ' });
    expect(new URL(requested).searchParams.has('name')).toBe(false);
  });

  it('returns an empty page when the API answers 404', async () => {
    await expect(charactersApi.getPage({ page: 1, name: 'nadie' })).resolves.toEqual({
      characters: [],
      totalPages: 0,
      totalCount: 0,
    });
  });

  it('throws on server errors', async () => {
    server.use(
      http.get(
        'https://rickandmortyapi.com/api/character',
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    await expect(charactersApi.getPage({ page: 1 })).rejects.toMatchObject({ status: 500 });
  });
});
