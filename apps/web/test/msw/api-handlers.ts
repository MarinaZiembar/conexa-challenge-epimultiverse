import { delay, http, HttpResponse } from 'msw';
import { apiCharacterPage, apiEpisode } from './api-data';

const API = 'https://rickandmortyapi.com/api';

export const CHARACTERS_URL = `${API}/character`;
export const EPISODES_URL = `${API}/episode/:ids`;

export const apiHandlers = [
  http.get(CHARACTERS_URL, ({ request }) => {
    const url = new URL(request.url);
    const page = apiCharacterPage(
      Number(url.searchParams.get('page') ?? 1),
      url.searchParams.get('name') ?? '',
    );
    if (page.results.length === 0) {
      return HttpResponse.json({ error: 'There is nothing here' }, { status: 404 });
    }
    return HttpResponse.json(page);
  }),

  http.get(EPISODES_URL, ({ params }) => {
    const ids = String(params.ids).split(',').map(Number);
    const episodes = ids.map(apiEpisode);
    return HttpResponse.json(ids.length === 1 ? episodes[0] : episodes);
  }),
];

export const serverError = (url: string) =>
  http.get(url, () => new HttpResponse(null, { status: 500 }), { once: true });

export const neverResponds = (url: string) =>
  http.get(url, async () => {
    await delay('infinite');
    return new HttpResponse(null);
  });
