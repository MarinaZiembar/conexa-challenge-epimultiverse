export const API_URL = 'https://rickandmortyapi.com/api';

const TIMEOUT_MS = 10_000;

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Request failed with status ${status}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

function withTimeout(signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal: withTimeout(signal) });

  if (!response.ok) {
    throw new HttpError(response.status);
  }

  return (await response.json()) as T;
}
