# Epimultiverse

[![CI](https://github.com/MarinaZiembar/conexa-challenge-epimultiverse/actions/workflows/ci.yml/badge.svg)](https://github.com/MarinaZiembar/conexa-challenge-epimultiverse/actions/workflows/ci.yml)

Compará en qué episodios coinciden dos personajes del multiverso de Rick and Morty.

- **Producción** (`main`): https://conexa-challenge-epimultiverse.vercel.app
- **Development** (`development`): https://epimultiverse-dev.vercel.app

Challenge técnico Front-end (Next.js + TypeScript) construido con datos de [The Rick and Morty API](https://rickandmortyapi.com/).

## Requisitos

- Node.js 22 (`nvm use`)
- pnpm 10 (`corepack enable`)

## Comandos

| Comando              | Qué hace                                     |
| -------------------- | -------------------------------------------- |
| `pnpm install`       | Instala dependencias y activa los git hooks  |
| `pnpm dev`           | Servidor de desarrollo en `localhost:3000`   |
| `pnpm build`         | Build de producción                          |
| `pnpm start`         | Sirve el build de producción                 |
| `pnpm ui:dev`        | Playground del paquete de UI (Vite)          |
| `pnpm ui:build`      | Build del paquete de UI (`packages/ui/dist`) |
| `pnpm lint`          | ESLint en todo el monorepo                   |
| `pnpm typecheck`     | Chequeo de tipos de cada paquete             |
| `pnpm test`          | Tests de la app y del paquete de UI          |
| `pnpm test:coverage` | Tests con reporte de cobertura               |
| `pnpm format`        | Formatea con Prettier                        |

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** con los tokens del diseño en `apps/web/src/app/globals.css`
- **Unbounded** como tipografía, servida localmente con Fontsource (funciona offline)
- **Three.js** con **React Three Fiber**, **drei** y **postprocessing** para la escena 3D de la home
- **Jest + React Testing Library**, con **Babel** como transformador de los tests
- **ESLint + Prettier**, con complejidad máxima de 10 por función
- **Husky + lint-staged + commitlint** en los git hooks

### Babel y SWC

La configuración de Babel está en `babel.config.js`, en la raíz del monorepo, y sólo la usan Jest (`babel-jest` con `rootMode: 'upward'`) y los paquetes de `packages/`. En `apps/web` no hay `.babelrc` ni `babel.config.js` a propósito: así Next sigue compilando con SWC, que es más rápido y necesario para `next/font`.

### ESLint

Además de las reglas de Next (`core-web-vitals` y `typescript`):

- `jsx-a11y` en modo strict
- Reglas con tipos: `no-floating-promises`, `no-misused-promises` y `consistent-type-imports`
- `import/order` alfabético
- `testing-library` y `jest-dom` en los archivos de test
- `complexity` máxima de 10 y `no-console` (salvo `warn` y `error`)

## Estructura

```
apps/
  web/                    App Next.js (se deploya en Vercel con Root Directory = apps/web)
    messages/             Textos de la app: es.json y en.json
    public/               Favicon, íconos y imagen OpenGraph
    src/
      app/[locale]/       Rutas y layout por idioma (/es, /en)
      components/         Un componente por carpeta
      i18n/               Configuración de next-intl
      proxy.ts            Detección de idioma y redirección desde /
      sw.ts               Service worker (Serwist)
packages/
  ui/                     @epimultiverse/ui: componentes base (Vite library mode)
    src/                  Un componente por carpeta
    playground/           Vitrina de componentes para `pnpm ui:dev`
```

ESLint (`eslint.config.mjs`) y Jest (`jest.config.mjs`, con un proyecto por paquete) se configuran en la raíz y se corren para todo el monorepo.

### Datos (The Rick and Morty API)

- `shared/lib/http.ts`: único lugar que llama a `fetch`. Lanza `HttpError` con el status y corta a los 10 s.
- `features/characters` y `features/episodes`: tipos de la API, adaptadores al modelo de dominio, servicios (`charactersApi.getPage`, `episodesApi.fetchByIds`) y hooks de TanStack Query (`useCharacters`, `useEpisodes`).
- Los episodios de los dos personajes se piden en un solo request (`/episode/1,2,3`); si la API devuelve un solo objeto, se normaliza a lista.
- Una búsqueda sin resultados (404 de la API) se trata como lista vacía, no como error.
- `QueryClient`: `staleTime` 24 h, `gcTime` 7 días, 2 reintentos (nunca en 404) y sin refetch al volver a la pestaña. Las Devtools sólo aparecen en desarrollo.
- Tests de red con MSW (`apps/web/test/msw`).

### Comparación de episodios

- `features/episodes/domain/compare-episodes.ts`: función pura `compareEpisodes(a, b)` que devuelve `onlyA`, `shared` y `onlyB` usando `Set` (O(n + m)), sin duplicados y ordenadas por número de episodio.
- `useEpisodeComparison()`: lee los dos personajes del store, pide la unión de sus episodios en un solo request y devuelve las tres listas con los datos de cada episodio (`S01E01`, nombre, fecha) más `status` (`idle` | `loading` | `error` | `success`) y `refetch`.
- Con un solo personaje pide y devuelve sus episodios (`allA` / `allB`); las listas Sólo / En común aparecen recién con los dos. Sin personajes queda en `idle` y no hace requests.

### Interfaz (diseño final de Figma)

- **Home** (`HomeHero`): título a todo el ancho, escena 3D con un loader circular mientras carga (sin 3D queda sólo el fondo del espacio), subtítulo y "Comenzar →".
- **Layout de la app**: header de 72 px con el logo, que vuelve al inicio, y dos botones de ícono:
  - **Música**: apagada por defecto. Al prenderla reproduce en loop la intro (`public/audio/rick-and-morty-intro.mp3`).
  - **Configuración**: abre un panel con "Reducir movimiento" y el cambio de idioma ES/EN.

  Debajo del header están la ventana verde y footer 56 px con créditos y link al repo. Desde 1024 px no hay scroll de página: sólo scrollean las listas y la grilla del selector.

- **Pantalla de comparación** (`CompareScreen`):
  - `Stepper` (1 · Personaje #1, 2 · Personaje #2, 3 · Episodios en común) con `aria-current="step"` y anuncio del paso actual.
  - `ComparisonSummary`: "Rick ⟷ Morty: 12 sólo Rick · 39 juntos · 3 sólo Morty", con `role="status"`.
  - Desktop (≥ 1024 px): tres columnas. `SlotColumn` #1 · `SharedColumn` · `SlotColumn` #2. El `CharacterPicker` se abre sobre la columna central y la derecha, como diálogo modal con foco atrapado; al cerrarlo, el foco vuelve a donde estaba.
  - `SlotColumn`: vacío, bloqueado (#2 antes del #1), eligiendo, fijo (`SlotCard` con un único botón para cambiar el personaje) y editando (lista en gris hasta confirmar). Debajo, `SlotEpisodes`: todos los episodios del personaje o, con los dos elegidos, sólo los episodios sin el otro ("Sólo #n").
  - `SharedColumn`: esperando, cargando, lista de episodios en común (verde ácido) o "Nunca coincidieron" con atajos para cambiar #1 o #2.
  - Mobile y tablet (< 1024 px): `MiniSlots` (avatares con el botón de cambiar y ∩), `EpisodeTabs` (#1 · En común · #2, `role="tablist"` con flechas) y el selector a pantalla completa.
- **Estados reutilizables**: `ErrorState` (mensaje traducido + Reintentar), `OfflineNotice`, `EmptyState` de `@epimultiverse/ui` y skeletons con el tamaño final de cards y filas (`EpisodeListSkeleton`), para no generar saltos de layout.
- **Tipografía**: Unbounded self-hosted con `next/font/local` (`src/app/fonts`), `display: swap` y fallback ajustado.
- **Métricas** (Lighthouse mobile): LCP 1,1 s y CLS 0 en `/es`; LCP 1,1 s y CLS 0,031 en `/es/compare`.

### Tests unitarios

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

### Tests de integración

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
  5. Cambiar la selección actualiza el resumen, que se anuncia con `role="status"`.
  6. Un personaje elegido en un lado queda deshabilitado en el otro.
  7. Error 500, timeout y error al cargar personajes: aparece el error y "Reintentar" recupera.
  8. Cambiar de idioma mantiene la selección.
  9. La selección se restaura al volver a montar la app.
- **Sin ruido**: cada escenario falla si React avisa de updates fuera de `act()`, y MSW rechaza cualquier request sin handler.

#### Tests de regresión de bugs del sprint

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

### Escena 3D y animaciones

- **Home.** Un cielo de estrellas en capas con nebulosas, la pistola de portales (`public/models/portal-gun.glb`, comprimida con meshopt) y un líquido verde animado dentro de la cápsula. Se puede girar arrastrando, con límites, y hacer clic en ella equivale a **Comenzar**. Tiene una aberración cromática leve en toda la escena que se acentúa alrededor del mouse.
- **Carga.** La escena se importa con `next/dynamic` (sin SSR) después de montar la página, así que el título sigue siendo el LCP. Mientras carga, o si no hay WebGL, o si el navegador renderiza por software, se ve el fondo estático de CSS.
- **Rendimiento.** DPR de 1.5 como máximo, sin texturas, calidad según el dispositivo y `PerformanceMonitor`: si los cuadros bajan, primero se saca el polvo estelar y después la escena queda quieta. Se pausa en pestañas ocultas.
- **Transición.** Al entrar, los textos se desvanecen, la cámara entra en el portal y la ventana de la app se recorta desde el verde. Al volver (clic en EPIMULTIVERSE), la ventana se expande y la cámara sale del portal. Los estados viven en `useExperienceStore` (`home → entering → app → leaving`) y los clics se bloquean mientras dura.
- **Ventana.** El fondo verde de la app es el mismo shader, más lento, con una paleta que mantiene el contraste del texto. Brilla un poco más cuando están elegidos los dos personajes.
- **Microinteracciones.** Selección de tarjeta con escala y brillo, aparición escalonada de episodios, contadores animados, cambio de página del selector y View Transitions al cambiar de idioma. Ninguna supera los 400 ms ni bloquea la interacción.
- **Movimiento reducido.** Con la preferencia del sistema o el botón del header, la escena queda en un cuadro fijo, se navega sin zoom y no hay animaciones no esenciales.

### Búsqueda de personajes

- El selector tiene un campo `type="search"` con label ("Buscar por nombre") y, a su derecha, un botón circular de filtro (`StatusFilter`). El botón abre un popover con Todos · Vivo · Muerto · Desconocido (`aria-expanded`, opciones con `aria-pressed`) que se cierra al elegir, al volver a tocar el botón, al hacer click afuera, al salir con Tab o con `Escape` (sin cerrar el selector). Con un status activo, el botón se pinta de verde y su nombre lo indica ("Filtrar por estado: Muerto").
- La búsqueda por nombre arranca a partir del **tercer carácter**, con un **debounce de 300 ms** (`useDebouncedValue`). Los espacios no cuentan: el texto se recorta, así que escribir sólo espacios nunca dispara un pedido. Con 1 o 2 caracteres el campo muestra "Escribí al menos 3 caracteres para buscar." (vinculado con `aria-describedby`).
- Pide `GET /api/character?name=…&status=…&page=N`. La query key incluye los filtros (`['characters', page, name, status]`), así cada búsqueda tiene su propia caché y también queda disponible offline si ya se hizo.
- Cuando cambia el término efectivo o el status se vuelve a la página 1 (`useCharacterSearch`); agregar espacios o quedarse con menos de 3 caracteres no resetea la paginación. Cada selector (#1 y #2) tiene su propia búsqueda.
- El 404 de la API sin resultados se muestra como "No encontramos personajes con ese nombre en este universo", con un botón para limpiar la búsqueda.
- La cantidad de resultados se anuncia con `aria-live` ("12 personajes encontrados").
- Teclado: el foco arranca en el campo al abrir el selector; `Escape` borra el texto y, con el campo vacío, cierra el selector.
- Offline, si la búsqueda no está en caché: "Esta búsqueda todavía no está disponible sin conexión".

### Idiomas (next-intl)

- Rutas `/es` (por defecto) y `/en`. `src/proxy.ts` redirige desde `/` (y desde cualquier ruta sin idioma) según la cookie `NEXT_LOCALE` o, si no hay, el idioma del navegador; sin preferencia queda en español. La cookie dura un año.
- Textos en `apps/web/messages/es.json` y `en.json`, tipados con `AppConfig` de next-intl: usar una key que no existe es un error de TypeScript.
- Se traducen la UI, los estados vacíos y de error, los `aria-label`, el estado de los personajes y las especies más comunes. Los nombres de personajes y episodios quedan como vienen de la API.
- Las fechas de emisión se formatean con `Intl` según el idioma (zona horaria UTC para que servidor y cliente coincidan).
- `LanguageSwitch` (arriba a la derecha): grupo de botones ES / EN con `aria-pressed` y `lang`. Cambia el idioma sin salir de la página y sin perder la selección (vive en el store).
- Metadata por idioma: título, descripción, `og:locale`, `<html lang>` y `hreflang` para las dos versiones.
- Controles:
  - ESLint `i18next/no-literal-string`: error si queda texto escrito a mano en el JSX o en `aria-label`, `title`, `alt`, `placeholder`, `label` o `description` (no aplica a tests).
  - Test de mensajes: las dos traducciones tienen las mismas keys, ninguna vacía y las mismas variables.
- En los tests, `test/render.tsx` envuelve con el proveedor de next-intl; se le puede pasar `locale: 'en'`.

### Accesibilidad

Objetivo WCAG 2.2 AA. El detalle y el checklist están en [`docs/a11y-report.md`](docs/a11y-report.md).

- Estructura: link "Saltar al contenido", `header` con la marca y las preferencias, `main`, `footer` con créditos y un solo `h1` por página.
- Foco: anillo de doble color (`--focus-ring`: ink por dentro, verde ácido por fuera) visible sobre todos los fondos.
- Preferencias en el header: idioma y **Reducir movimiento** (respeta `prefers-reduced-motion` y se puede cambiar a mano; marca `<html data-reduced-motion>`).
- `NetworkStatus` avisa con `role="status"` cuando se pierde la conexión.
- Responsive: una columna por debajo de 1024 px, sin scroll horizontal a 320 px ni con zoom al 200 %.
- Tests: cada componente (app y `@epimultiverse/ui`) tiene un test de `jest-axe` (`test/axe.ts`).

### SEO y vista previa al compartir

- Metadata por idioma con la Metadata API de Next (`src/shared/lib/seo.ts`): título con template, descripción, canonical, `hreflang` (es, en y x-default), OpenGraph y Twitter (`summary_large_image`) con `public/og-image.jpg` (1200×630).
- Favicon SVG, `favicon.ico` (16 y 32 px) y `apple-touch-icon.png` (180 px) en `public/`.
- `robots.txt` y `sitemap.xml` generados con `src/app/robots.ts` y `src/app/sitemap.ts`.
- La URL absoluta sale de `NEXT_PUBLIC_SITE_URL`; si no está, en Vercel se usa `VERCEL_PROJECT_PRODUCTION_URL`.

### PWA y modo sin conexión

- **Instalable**: un manifest por idioma (`/es/manifest.webmanifest`, `/en/manifest.webmanifest`), generado en `src/shared/lib/build-manifest.ts`. Incluye íconos 192/512, versiones maskable y capturas desktop y mobile (`public/screenshots`).
- **Service worker** con Serwist (`@serwist/turbopack`), que funciona con el build de Turbopack de Next 16:
  - `src/sw.ts` es el worker; `src/app/serwist/[path]/route.ts` lo compila y lo sirve en `/serwist/sw.js`.
  - Precache: app shell, `/es`, `/en`, `/compare`, páginas `~offline` y manifests.
  - API `rickandmortyapi.com/api/*` con StaleWhileRevalidate. Avatares (directos y por `/_next/image`) con CacheFirst, 30 días y hasta 300 entradas.
  - Navegaciones sin caché caen en `/es/~offline` o `/en/~offline`.
  - No hace `skipWaiting` solo: `UpdatePrompt` avisa "Hay una nueva versión" con un botón **Recargar**. Solo se registra en producción.
- **Datos**: TanStack Query guarda su caché en IndexedDB (`idb-keyval`) con `PersistQueryClientProvider`, `maxAge` de 7 días y `buster` igual a la versión de la app. Las queries usan `networkMode: 'offlineFirst'`, así que primero preguntan a la red y al service worker.
- **Sin conexión**:
  - `NetworkStatus` avisa con `role="status"`.
  - Si una lista o una comparación no está en caché, `OfflineNotice` dice "Esta página todavía no está disponible sin conexión" y se carga sola cuando vuelve la red.

Para probarlo: `pnpm build && pnpm start`, abrir `/es/compare`, elegir dos personajes y después poner DevTools en _Offline_ y recargar.

### Estado

- **Zustand** (`src/store/selection.store.ts`): personajes elegidos (`character1`, `character2`) y estado del panel selector (`activeSlot`, `isPanelOpen`). Acciones `select`, `clear`, `swap`, `open` y `close`. No permite el mismo personaje en los dos slots y, al elegir el #1, abre el panel para el #2.
  - Persiste sólo los personajes en `localStorage` (con versión y `migrate`); se rehidrata en el cliente desde `AppProviders` para evitar diferencias con el HTML del servidor.
  - Selectores atómicos: `useCharacter1`, `useCharacter2`, `useBothSelected`, `useActiveSlot`, `useIsPanelOpen`.
  - Redux DevTools sólo en desarrollo.
- **Context API** (`src/shared/providers`):
  - `PreferencesProvider`: `reducedMotion` según `prefers-reduced-motion`, con override manual guardado en `localStorage`.
  - `NetworkStatusProvider`: `isOnline` a partir de los eventos `online` / `offline`.
  - `AppProviders` los compone junto con TanStack Query y se usa en el layout raíz.

### @epimultiverse/ui

Componentes presentacionales reutilizables: `Button`, `Badge`, `Card`, `Skeleton`, `Spinner`, `VisuallyHidden` y `EmptyState`.

- La app los importa desde el código fuente (`workspace:*` + `transpilePackages` en Next), así no hace falta compilar el paquete antes de levantar la app.
- `pnpm ui:build` genera `dist/` con ESM, tipos (`.d.ts`) y `styles.css`, listo para publicarse si hiciera falta. El CI lo compila en cada PR.
- Los estilos usan los tokens del diseño como variables CSS (`--color-acid-green`, `--color-ink`, …) con valores por defecto.

Cada componente vive en su propia carpeta:

```
components/wordmark/
  index.ts
  wordmark.tsx
  wordmark.styles.css
  wordmark.test.tsx
```

## Git hooks

**pre-commit**: sólo sobre los archivos modificados, en este orden:

1. Chequeo de tipos de TypeScript
2. ESLint (cualquier error o warning frena el commit)
3. Los tests relacionados con esos archivos (`jest --findRelatedTests`)
4. Prettier

**commit-msg**: commitlint valida que el mensaje siga Conventional Commits (`tipo(CCE-n): descripción`).

## CI y deploy

- **GitHub Actions** (`.github/workflows/ci.yml`) en cada PR y push a `main` / `development`: lint → tipos → formato → tests con cobertura → build de la app → build del paquete de UI. El reporte de cobertura queda como artifact.
- **Vercel**, con Root Directory `apps/web`: `main` se publica en producción, `development` en su propio dominio y cada PR tiene su preview.
- `main` y `development` están protegidas: el CI tiene que pasar para poder mergear.

## Git flow

- `main`: producción (Vercel)
- `development`: integración (Vercel)
- Una rama por tarea de Jira: `tipo/CCE-<número>-descripcion-corta` (ej. `feature/CCE-11-setup-proyecto`) con PR hacia `development`.
- Commits con [Conventional Commits](https://www.conventionalcommits.org/): `feat(CCE-11): ...`

## Documentación

- Tablero: Jira · Conexa - Challenge - Epimultiverse
- Diseño: Figma · Conexa - Challenge - Epimultiverse
- Accesibilidad: [`docs/a11y-report.md`](docs/a11y-report.md)
