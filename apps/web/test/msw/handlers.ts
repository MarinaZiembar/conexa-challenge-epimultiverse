import { http, HttpResponse } from 'msw';
import { makeApiEpisode, makeApiPage } from './fixtures';

const API = 'https://rickandmortyapi.com/api';

const API_STATUS: Record<string, 'Alive' | 'Dead' | 'unknown'> = {
  alive: 'Alive',
  dead: 'Dead',
  unknown: 'unknown',
};

export const handlers = [
  http.get(`${API}/character`, ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const name = url.searchParams.get('name')?.toLowerCase();
    const status = url.searchParams.get('status');
    const data = makeApiPage(page);

    if (!name && !status) {
      return HttpResponse.json(data);
    }

    const results = data.results
      .filter((character) => !name || character.name.toLowerCase().includes(name))
      .map((character) =>
        status ? { ...character, status: API_STATUS[status] ?? 'unknown' } : character,
      );

    if (results.length === 0) {
      return HttpResponse.json({ error: 'There is nothing here' }, { status: 404 });
    }

    return HttpResponse.json({
      info: { count: results.length, pages: 1, next: null, prev: null },
      results,
    });
  }),

  http.get(`${API}/episode/:ids`, ({ params }) => {
    const ids = String(params.ids).split(',').map(Number);
    const episodes = ids.map(makeApiEpisode);
    return HttpResponse.json(ids.length === 1 ? episodes[0] : episodes);
  }),
];
