import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { del, get, set } from 'idb-keyval';

export const QUERY_CACHE_KEY = 'epimultiverse-query-cache';
export const QUERY_CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
export const CACHE_BUSTER = process.env.NEXT_PUBLIC_APP_VERSION ?? 'dev';

async function attempt<T>(action: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await action();
  } catch {
    return fallback;
  }
}

export const indexedDbStorage = {
  getItem: (key: string) => attempt(async () => (await get<string>(key)) ?? null, null),
  setItem: (key: string, value: string) => attempt(() => set(key, value), undefined),
  removeItem: (key: string) => attempt(() => del(key), undefined),
};

export function makeQueryPersister() {
  return createAsyncStoragePersister({ storage: indexedDbStorage, key: QUERY_CACHE_KEY });
}
