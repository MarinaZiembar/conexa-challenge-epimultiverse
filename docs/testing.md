# Testing

Estrategia y detalle de los tests. El resumen está en el [README](../README.md).

## Tests unitarios

- **Herramientas:** Jest con `jsdom` y Babel, React Testing Library, `user-event`, `jest-dom`, `jest-axe` y MSW para la red.
- **Setup global** (`apps/web/jest.setup.ts`): MSW, mocks de `IntersectionObserver` y `ResizeObserver`, y reseteo de los stores de Zustand después de cada test.
- **Utilidades** (`apps/web/test`):

  | Utilidad                              | Para qué sirve                                                                                                                                                            |
  | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `renderWithProviders()`               | QueryClient sin reintentos, next-intl con los mensajes reales, preferencias, estado de red y stores reseteados. Acepta `locale`, `queryClient` y una `selection` inicial. |
  | `render()`                            | Sólo next-intl.                                                                                                                                                           |
  | `createQueryWrapper()`                | Para probar hooks con TanStack Query.                                                                                                                                     |
  | `mockMatchMedia()` y `mockViewport()` | Para controlar las media queries.                                                                                                                                         |
  | `axe()`                               | Chequeo de accesibilidad.                                                                                                                                                 |

- **Criterios de los tests**
  - Se busca por rol y nombre accesible, no por clases. No hay snapshots.
  - Las interacciones se hacen con `user-event`.
  - Cada componente tiene un chequeo con `jest-axe`.
- **WebGL**
  - jsdom no tiene WebGL. El renderer del portal se prueba con un contexto falso, y la cámara, el arrastre y las capas de estrellas, con los hooks de React Three Fiber mockeados.
  - Quedan fuera de la cobertura el service worker, el proxy de idiomas, los archivos de tipos y las páginas o rutas de Next. Esos se verifican en el build y en los tests end-to-end.
- **Umbrales de cobertura** (`pnpm test:coverage`, también en CI): 80 % global en statements, branches, functions y lines, y 100 % en `features/episodes/domain`.

## Tests de integración

`apps/web/test/integration/epimultiverse.integration.test.tsx` monta la app completa con `AppHarness`: providers reales, el selector de idioma y la pantalla de comparación.

- **Red mockeada con MSW v2** (`test/msw/api-handlers.ts`), con datos reales de la API recortados a los episodios 1 a 13 (`test/msw/api-data.ts`):
  - personajes: Rick, Morty, Summer, Beth, Jerry, Abradolf Lincler, Birdperson y Mr. Meeseeks;
  - páginas de 4 personajes;
  - el episodio sólo se devuelve como objeto cuando se pide uno solo.
- **Handlers de error**: `serverError()` (500 una vez) y `neverResponds()` (timeout).
- **Cobertura de los 9 escenarios de la CCE-31**:
  1. Carga inicial con skeletons y después la página 1.
  2. Paginación independiente en #1 y #2.
  3. Con 0 o 1 personaje no hay comparación. Con uno, sólo se piden sus episodios.
  4. Listas correctas de Sólo #1, En común y Sólo #2.
  5. Cambiar la selección actualiza los resultados y el foco vuelve a la columna En común, que se anuncia con su título.
  6. Un personaje elegido en un lado queda deshabilitado en el otro.
  7. Error 500, timeout y error al cargar personajes: aparece el error y "Reintentar" recupera.
  8. Cambiar de idioma mantiene la selección.
  9. La selección se restaura al volver a montar la app.
- **Sin ruido**: cada escenario falla si React avisa de updates fuera de `act()`, y MSW rechaza cualquier request sin handler.

## Tests de regresión de bugs del sprint

| Bug                                                                       | Test                                                                                         |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| El stepper entraba en un loop de renders al cambiar el store              | `stepper.test.tsx` · _updates with the store without re-rendering forever_                   |
| La búsqueda arrancaba con menos de 3 caracteres o con espacios            | `use-character-search.test.ts` · _needs at least 3 characters_ y _never searches for spaces_ |
| Se precargaba la página 2 con el total de páginas de la búsqueda anterior | `use-characters.test.tsx` · _does not prefetch using the page count of the previous search_  |
| Dos botones se llamaban "Limpiar búsqueda"                                | `character-search.test.tsx` · botón "Borrar el texto"                                        |
| El filtro de estado no se cerraba al hacer clic afuera o con Escape       | `status-filter.test.tsx`                                                                     |
| Error si el navegador no tiene service workers                            | `update-prompt.test.tsx` · _does nothing when the browser has no service workers_            |
| La escena 3D se congelaba por el monitor de rendimiento                   | `home-scene.test.tsx` · _keeps animating with motion allowed_                                |
| Un cuadro lento salteaba el zoom al portal                                | `camera-rig.test.tsx` · _does not skip the zoom when a frame takes too long_                 |
| Al volver a la home se quitaba el verde antes de cargar la escena         | `home-backdrop.test.tsx` · _zooms out of the portal when coming back from the app_           |
