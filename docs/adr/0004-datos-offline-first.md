# ADR-0004 · TanStack Query offline-first persistido en IndexedDB

**Estado:** Aceptada · CCE-15, CCE-27, CCE-35

## Contexto

La Rick and Morty API es pública y sus datos casi no cambian. La app tiene que funcionar sin conexión con lo que ya se consultó.

## Decisión

- `fetch` sólo en `shared/lib/http.ts`, con timeout de 10 s y `HttpError` con el status.
- Servicios y adapters por feature: los componentes nunca ven el formato de la API.
- `staleTime` de 24 h, `gcTime` de 7 días, 2 reintentos (nunca en 404) y `networkMode: 'offlineFirst'`.
- La caché de queries se persiste en IndexedDB (`idb-keyval`) con `buster` igual a la versión de la app.
- Los episodios de los dos personajes se piden en un solo request (`/episode/1,2,3`), y la respuesta de un solo episodio (objeto) se normaliza a lista.
- El 404 de una búsqueda sin resultados se trata como lista vacía.
- El service worker cachea la API con StaleWhileRevalidate y los avatares con CacheFirst.

## Consecuencias

- Lo consultado una vez se puede volver a ver offline, aunque se recargue la página.
- Cuando algo no está en caché, se muestra un aviso específico en vez de un error genérico.
