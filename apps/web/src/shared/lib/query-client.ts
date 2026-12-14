import { QueryClient } from '@tanstack/react-query';
import { HttpError } from './http';

const HOUR = 60 * 60 * 1000;
const MAX_RETRIES = 2;

export function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof HttpError && error.status === 404) {
    return false;
  }

  return failureCount < MAX_RETRIES;
}

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 24 * HOUR,
        gcTime: 7 * 24 * HOUR,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
        networkMode: 'offlineFirst',
      },
    },
  });
}
