/// <reference lib="webworker" />
import { defaultCache } from '@serwist/turbopack/worker';
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from 'serwist';
import { CacheFirst, ExpirationPlugin, Serwist, StaleWhileRevalidate } from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const API_URL = 'https://rickandmortyapi.com/api/';
const AVATAR_URL = `${API_URL}character/avatar/`;
const DAY = 24 * 60 * 60;

const avatarCache = new CacheFirst({
  cacheName: 'rick-and-morty-avatars',
  plugins: [new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 30 * DAY })],
});

const isOptimizedAvatar = (url: URL) =>
  url.pathname === '/_next/image' && (url.searchParams.get('url') ?? '').startsWith(AVATAR_URL);

const runtimeCaching: RuntimeCaching[] = [
  { matcher: ({ url }) => url.href.startsWith(AVATAR_URL), handler: avatarCache },
  { matcher: ({ url }) => isOptimizedAvatar(url), handler: avatarCache },
  {
    matcher: ({ url }) => url.href.startsWith(API_URL),
    handler: new StaleWhileRevalidate({
      cacheName: 'rick-and-morty-api',
      plugins: [new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 7 * DAY })],
    }),
  },
  ...defaultCache,
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
  fallbacks: {
    entries: [
      {
        url: '/en/~offline',
        matcher: ({ request }) =>
          request.destination === 'document' && new URL(request.url).pathname.startsWith('/en'),
      },
      {
        url: '/es/~offline',
        matcher: ({ request }) => request.destination === 'document',
      },
    ],
  },
});

serwist.addEventListeners();
