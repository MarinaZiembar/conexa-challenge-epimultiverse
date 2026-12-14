import { HttpError } from './http';
import { makeQueryClient, shouldRetry } from './query-client';

describe('query client', () => {
  it('retries up to two times on network or server errors', () => {
    expect(shouldRetry(0, new HttpError(500))).toBe(true);
    expect(shouldRetry(1, new Error('network'))).toBe(true);
    expect(shouldRetry(2, new HttpError(500))).toBe(false);
  });

  it('does not retry a 404', () => {
    expect(shouldRetry(0, new HttpError(404))).toBe(false);
  });

  it('uses long cache times and no refetch on focus', () => {
    const options = makeQueryClient().getDefaultOptions().queries;
    expect(options?.staleTime).toBe(24 * 60 * 60 * 1000);
    expect(options?.gcTime).toBe(7 * 24 * 60 * 60 * 1000);
    expect(options?.refetchOnWindowFocus).toBe(false);
  });

  it('tries the network (and the service worker cache) before pausing offline', () => {
    expect(makeQueryClient().getDefaultOptions().queries?.networkMode).toBe('offlineFirst');
  });
});
