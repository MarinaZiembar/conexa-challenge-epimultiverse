import { http, HttpResponse } from 'msw';
import { server } from '../../../test/msw/server';
import { getJson, HttpError } from './http';

const URL = 'https://rickandmortyapi.com/api/test';

describe('getJson', () => {
  it('returns the parsed body', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ ok: true })));
    await expect(getJson(URL)).resolves.toEqual({ ok: true });
  });

  it('throws an HttpError with the status when the response is not ok', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 500 })));
    await expect(getJson(URL)).rejects.toMatchObject({ name: 'HttpError', status: 500 });
  });

  it('can be cancelled with an AbortSignal', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ ok: true })));
    const controller = new AbortController();
    controller.abort();
    await expect(getJson(URL, controller.signal)).rejects.toThrow();
  });

  it('exposes the status on HttpError', () => {
    const error = new HttpError(404);
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(404);
    expect(error.message).toBe('Request failed with status 404');
  });
});
