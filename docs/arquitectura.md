# Arquitectura y funcionalidades

Detalle técnico de cada parte de la app. El resumen está en el [README](../README.md) y el porqué de las decisiones, en los [ADR](adr/).

## Datos (The Rick and Morty API)

- `shared/lib/http.ts`: único lugar que llama a `fetch`. Lanza `HttpError` con el status y corta a los 10 s.
- `features/characters` y `features/episodes`: tipos de la API, adaptadores al modelo de dominio, servicios (`charactersApi.getPage`, `episodesApi.fetchByIds`) y hooks de TanStack Query (`useCharacters`, `useEpisodes`).
- Los episodios de los dos personajes se piden en un solo request (`/episode/1,2,3`); si la API devuelve un solo objeto, se normaliza a lista.
- Una búsqueda sin resultados (404 de la API) se trata como lista vacía, no como error.
- `QueryClient`: `staleTime` 24 h, `gcTime` 7 días, 2 reintentos (nunca en 404) y sin refetch al volver a la pestaña. Las Devtools sólo aparecen en desarrollo.
- Tests de red con MSW (`apps/web/test/msw`).

## Comparación de episodios

- `features/episodes/domain/compare-episodes.ts`: función pura `compareEpisodes(a, b)` que devuelve `onlyA`, `shared` y `onlyB` usando `Set` (O(n + m)), sin duplicados y ordenadas por número de episodio.
- `useEpisodeComparison()`: lee los dos personajes del store, pide la unión de sus episodios en un solo request y devuelve las tres listas con los datos de cada episodio (`S01E01`, nombre, fecha) más `status` (`idle` | `loading` | `error` | `success`) y `refetch`.
- Con un solo personaje pide y devuelve sus episodios (`allA` / `allB`); las listas Sólo / En común aparecen recién con los dos. Sin personajes queda en `idle` y no hace requests.

## Interfaz (diseño final de Figma)

- **Home** (`HomeHero`): título a todo el ancho, escena 3D con un loader circular mientras carga (sin 3D queda sólo el fondo del espacio), subtítulo y "Comenzar →".
- **Layout de la app**: header de 72 px con el logo, que vuelve al inicio, y dos botones de ícono:
  - **Música**: apagada por defecto. Al prenderla reproduce en loop la intro (`public/audio/rick-and-morty-intro.mp3`).
  - **Configuración**: abre un panel con "Reducir movimiento" y el cambio de idioma ES/EN.

  Debajo del header están la ventana verde y footer 56 px con créditos y link al repo. Desde 1024 px no hay scroll de página: sólo scrollean las listas y la grilla del selector.

- **Pantalla de comparación** (`CompareScreen`):
  - `Stepper` (1 · Personaje #1, 2 · Personaje #2, 3 · Episodios en común) con `aria-current="step"` y anuncio del paso actual.
  - Desktop (≥ 1024 px): tres columnas. `SlotColumn` #1 · `SharedColumn` · `SlotColumn` #2. El `CharacterPicker` se abre sobre la columna central y la derecha, como diálogo modal con foco atrapado; al cerrarlo, el foco vuelve a donde estaba.
  - `SlotColumn`: vacío, bloqueado (#2 antes del #1), eligiendo, fijo (`SlotCard` con un único botón para cambiar el personaje) y editando (lista en gris hasta confirmar). Debajo, `SlotEpisodes`: todos los episodios del personaje o, con los dos elegidos, sólo los episodios sin el otro ("Sólo #n").
  - `SharedColumn`: esperando, cargando, lista de episodios en común (verde ácido) o "Nunca coincidieron" con atajos para cambiar #1 o #2.
  - Mobile y tablet (< 1024 px): `MiniSlots` (avatares con el botón de cambiar y +), `EpisodeTabs` (#1 · En común · #2, `role="tablist"` con flechas) y el selector a pantalla completa.
- **Estados reutilizables**: `ErrorState` (mensaje traducido + Reintentar), `OfflineNotice`, `EmptyState` de `@epimultiverse/ui` y skeletons con el tamaño final de cards y filas (`EpisodeListSkeleton`), para no generar saltos de layout.
- **Tipografía**: Unbounded self-hosted con `next/font/local` (`src/app/fonts`), `display: swap` y fallback ajustado.
- **Métricas** (Lighthouse mobile): LCP 1,1 s y CLS 0 en `/es`; LCP 1,1 s y CLS 0,031 en `/es/compare`.

## Escena 3D y animaciones

- **Home.** Un cielo de estrellas en capas con nebulosas, la pistola de portales (`public/models/portal-gun.glb`, comprimida con meshopt) y un líquido verde animado dentro de la cápsula. Se puede girar arrastrando, con límites, y hacer clic en ella equivale a **Comenzar**. Tiene una aberración cromática leve en toda la escena que se acentúa alrededor del mouse.
- **Carga.** La escena se importa con `next/dynamic` (sin SSR) después de montar la página, así que el título sigue siendo el LCP. Mientras carga, o si no hay WebGL, o si el navegador renderiza por software, se ve el fondo estático de CSS.
- **Rendimiento.** DPR de 1.5 como máximo, sin texturas, calidad según el dispositivo y `PerformanceMonitor`: si los cuadros bajan, primero se saca el polvo estelar y después la escena queda quieta. Se pausa en pestañas ocultas.
- **Transición.** Al entrar, los textos se desvanecen, la cámara entra en el portal y la ventana de la app se recorta desde el verde. Al volver (clic en EPIMULTIVERSE), la ventana se expande y la cámara sale del portal. Los estados viven en `useExperienceStore` (`home → entering → app → leaving`) y los clics se bloquean mientras dura.
- **Ventana.** El fondo verde de la app es el mismo shader, más lento, con una paleta que mantiene el contraste del texto. Brilla un poco más cuando están elegidos los dos personajes.
- **Microinteracciones.** Selección de tarjeta con escala y brillo, aparición escalonada de episodios, contadores animados, cambio de página del selector y View Transitions al cambiar de idioma. Ninguna supera los 400 ms ni bloquea la interacción.
- **Movimiento reducido.** Con la preferencia del sistema o el botón del header, la escena queda en un cuadro fijo, se navega sin zoom y no hay animaciones no esenciales.

## Búsqueda de personajes

- El selector tiene un campo `type="search"` con label ("Buscar por nombre") y, a su derecha, un botón circular de filtro (`StatusFilter`). El botón abre un popover con Todos · Vivo · Muerto · Desconocido (`aria-expanded`, opciones con `aria-pressed`) que se cierra al elegir, al volver a tocar el botón, al hacer click afuera, al salir con Tab o con `Escape` (sin cerrar el selector). Con un status activo, el botón se pinta de verde y su nombre lo indica ("Filtrar por estado: Muerto").
- La búsqueda por nombre arranca a partir del **tercer carácter**, con un **debounce de 300 ms** (`useDebouncedValue`). Los espacios no cuentan: el texto se recorta, así que escribir sólo espacios nunca dispara un pedido. Con 1 o 2 caracteres el campo muestra "Escribí al menos 3 caracteres para buscar." (vinculado con `aria-describedby`).
- Pide `GET /api/character?name=…&status=…&page=N`. La query key incluye los filtros (`['characters', page, name, status]`), así cada búsqueda tiene su propia caché y también queda disponible offline si ya se hizo.
- Cuando cambia el término efectivo o el status se vuelve a la página 1 (`useCharacterSearch`); agregar espacios o quedarse con menos de 3 caracteres no resetea la paginación. Cada selector (#1 y #2) tiene su propia búsqueda.
- El 404 de la API sin resultados se muestra como "No encontramos personajes con ese nombre en este universo", con un botón para limpiar la búsqueda.
- La cantidad de resultados se anuncia con `aria-live` ("12 personajes encontrados").
- Teclado: el foco arranca en el campo al abrir el selector; `Escape` borra el texto y, con el campo vacío, cierra el selector.
- Offline, si la búsqueda no está en caché: "Esta búsqueda todavía no está disponible sin conexión".

## Idiomas (next-intl)

- Rutas `/es` (por defecto) y `/en`. `src/proxy.ts` redirige desde `/` (y desde cualquier ruta sin idioma) según la cookie `NEXT_LOCALE` o, si no hay, el idioma del navegador; sin preferencia queda en español. La cookie dura un año.
- Textos en `apps/web/src/i18n/messages/es.json` y `en.json`, tipados con `AppConfig` de next-intl: usar una key que no existe es un error de TypeScript.
- Se traducen la UI, los estados vacíos y de error, los `aria-label`, el estado de los personajes y las especies más comunes. Los nombres de personajes y episodios quedan como vienen de la API.
- Las fechas de emisión se formatean con `Intl` según el idioma (zona horaria UTC para que servidor y cliente coincidan).
- `LanguageSwitch` (dentro del menú de configuración del header): grupo de botones ES / EN con `aria-pressed` y `lang`. Cambia el idioma sin salir de la página y sin perder la selección (vive en el store).
- Metadata por idioma: título, descripción, `og:locale`, `<html lang>` y `hreflang` para las dos versiones.
- Controles:
  - ESLint `i18next/no-literal-string`: error si queda texto escrito a mano en el JSX o en `aria-label`, `title`, `alt`, `placeholder`, `label` o `description` (no aplica a tests).
  - Test de mensajes: las dos traducciones tienen las mismas keys, ninguna vacía y las mismas variables.
- En los tests, `test/render.tsx` envuelve con el proveedor de next-intl; se le puede pasar `locale: 'en'`.

## SEO y vista previa al compartir

- Metadata por idioma con la Metadata API de Next (`src/shared/lib/seo.ts`): título con template, descripción, canonical, `hreflang` (es, en y x-default), OpenGraph y Twitter (`summary_large_image`) con `public/og-image.jpg` (1200×630).
- Favicon SVG, `favicon.ico` (16 y 32 px) y `apple-touch-icon.png` (180 px) en `public/`.
- **Sin indexación en buscadores**: `src/app/robots.ts` devuelve `Disallow: /`, todas las páginas llevan `<meta name="robots" content="noindex, nofollow">` (`NO_INDEX` en `seo.ts`) y `next.config.ts` agrega el header `X-Robots-Tag: noindex, nofollow`. No hay sitemap.
- La URL absoluta sale de `NEXT_PUBLIC_SITE_URL`; si no está, en Vercel se usa `VERCEL_PROJECT_PRODUCTION_URL`.

## PWA y modo sin conexión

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

## Estado

- **Zustand** (`src/store/selection.store.ts`): personajes elegidos (`character1`, `character2`) y estado del panel selector (`activeSlot`, `isPanelOpen`). Acciones `select`, `clear`, `swap`, `open` y `close`. No permite el mismo personaje en los dos slots y, al elegir el #1, abre el panel para el #2.
  - Persiste sólo los personajes en `localStorage` (con versión y `migrate`); se rehidrata en el cliente desde `AppProviders` para evitar diferencias con el HTML del servidor.
  - Selectores atómicos: `useCharacter1`, `useCharacter2`, `useBothSelected`, `useActiveSlot`, `useIsPanelOpen`.
  - Redux DevTools sólo en desarrollo.
- **Context API** (`src/shared/providers`):
  - `PreferencesProvider`: `reducedMotion` según `prefers-reduced-motion`, con override manual guardado en `localStorage`.
  - `NetworkStatusProvider`: `isOnline` a partir de los eventos `online` / `offline`.
  - `AppProviders` los compone junto con TanStack Query y se usa en el layout raíz.

## @epimultiverse/ui

Componentes presentacionales reutilizables: `Button`, `Badge`, `Card`, `Skeleton`, `Spinner`, `VisuallyHidden` y `EmptyState`.

- La app los importa desde el código fuente (`workspace:*` + `transpilePackages` en Next), así no hace falta compilar el paquete antes de levantar la app.
- `pnpm ui:build` genera `dist/` con ESM, tipos (`.d.ts`) y `styles.css`, listo para publicarse si hiciera falta. El CI lo compila en cada PR.
- Los tokens del diseño (`--color-acid-green`, `--color-ink`, …) viven en `src/theme.css` como `@theme` de Tailwind. La app lo importa en `globals.css`, así hay una sola fuente de verdad, y el build del paquete los compila con valores por defecto.

## Estilos

- Cada `.styles.css` declara sus clases con `@apply` y utilidades de Tailwind, nunca con declaraciones CSS sueltas.
- Los archivos de la app hacen `@reference` a `globals.css`. Los del paquete de UI hacen `@reference` a `tailwindcss` y a su `theme.css`.
- Las únicas excepciones son los `@keyframes`, donde Tailwind no permite `@apply`.

Cada componente vive en su propia carpeta:

```
components/wordmark/
  index.ts
  wordmark.tsx
  wordmark.styles.css
  wordmark.test.tsx
```
