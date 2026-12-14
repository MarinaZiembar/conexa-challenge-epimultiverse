import { http, HttpResponse } from 'msw';
import { makeApiEpisode, makeApiPage } from './fixtures';

const API = 'https://rickandmortyapi.com/api';

export const handlers = [
  http.get(`${API}/character`, ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const name = url.searchParams.get('name');

    if (name === 'nadie') {
      return HttpResponse.json({ error: 'There is nothing here' }, { status: 404 });
    }

    return HttpResponse.json(makeApiPage(page));
  }),

  http.get(`${API}/episode/:ids`, ({ params }) => {
    const ids = String(params.ids).split(',').map(Number);
    const episodes = ids.map(makeApiEpisode);
    return HttpResponse.json(ids.length === 1 ? episodes[0] : episodes);
  }),
];
