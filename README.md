# Epimultiverse

[![CI](https://github.com/MarinaZiembar/conexa-challenge-epimultiverse/actions/workflows/ci.yml/badge.svg)](https://github.com/MarinaZiembar/conexa-challenge-epimultiverse/actions/workflows/ci.yml)

Compará en qué episodios coinciden dos personajes del multiverso de Rick and Morty: elegí dos personajes y la app te muestra en qué episodios aparece cada uno solo y en cuáles coinciden. Usa los datos de [The Rick and Morty API](https://rickandmortyapi.com/).

Es el challenge técnico Front-end para Cliente X.

![Epimultiverse](apps/web/public/og-image.jpg)

## Links

| Qué                         | Dónde                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Producción (`main`)         | https://conexa-challenge-epimultiverse.vercel.app                                                          |
| Development (`development`) | https://epimultiverse-dev.vercel.app                                                                       |
| Diseño (Figma)              | [Conexa - Challenge - Epimultiverse](https://www.figma.com/design/O071q7noP01O6cNF6Oso53)                  |
| Tablero (Jira)              | [Sprint 1 — Epimultiverse](https://marinaziembar-team.atlassian.net/jira/software/projects/CCE/boards/3)   |
| Documentación               | [PRD](docs/PRD.md) · [RFC-001](docs/RFC-001.md) · [ADRs](docs/adr/) · [Accesibilidad](docs/a11y-report.md) |

El tablero de Jira y el archivo de Figma requieren acceso: pedilo a Marina Ziembar.

## Cómo correrlo

Requisitos: Node.js 22 y pnpm 10.

```bash
git clone https://github.com/MarinaZiembar/conexa-challenge-epimultiverse.git
cd conexa-challenge-epimultiverse
nvm use            # usa la versión de .nvmrc (22)
corepack enable    # activa pnpm 10, la versión fijada en package.json
pnpm install       # instala todo el monorepo y los git hooks
pnpm dev           # http://localhost:3000 → redirige a /es
```

No hace falta ninguna variable de entorno. `NEXT_PUBLIC_SITE_URL` es opcional: define la URL absoluta de la metadata y de las imágenes para compartir.

### Comandos

| Comando              | Qué hace                                                        |
| -------------------- | --------------------------------------------------------------- |
| `pnpm dev`           | Servidor de desarrollo en `localhost:3000`                      |
| `pnpm build`         | Build de producción de la app                                   |
| `pnpm start`         | Sirve el build (necesario para probar la PWA y el modo offline) |
| `pnpm test`          | Tests unitarios y de integración (app y paquete de UI)          |
| `pnpm test:coverage` | Tests con reporte de cobertura en `coverage/`                   |
| `pnpm lint`          | ESLint en todo el monorepo                                      |
| `pnpm typecheck`     | TypeScript en cada paquete                                      |
| `pnpm format`        | Formatea con Prettier                                           |
| `pnpm ui:dev`        | Playground del paquete de UI (Vite)                             |
| `pnpm ui:build`      | Build del paquete de UI (`packages/ui/dist`)                    |

Los tests end-to-end con Playwright son parte de la épica de QA ([CCE-4](https://marinaziembar-team.atlassian.net/browse/CCE-4)) y todavía no están en el repo.

## Stack y por qué

| Herramienta                                              | Para qué                               | Por qué                                                                                                                                  |
| -------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js 16** (App Router, Turbopack) + **React 19**    | Framework                              | Rutas por idioma, metadata y OpenGraph nativos, primer render en el servidor ([ADR-0002](docs/adr/0002-next-16-turbopack-y-serwist.md)). |
| **TypeScript** strict                                    | Tipado                                 | Contratos claros entre la API, el dominio y la UI. Las keys de traducción también están tipadas.                                         |
| **pnpm workspaces** + **Vite**                           | Monorepo y paquete `@epimultiverse/ui` | Componentes base reutilizables, con playground y build en library mode ([ADR-0001](docs/adr/0001-monorepo-y-paquete-ui.md)).             |
| **Tailwind CSS 4**                                       | Estilos                                | Los tokens de Figma quedan como variables en `@theme`.                                                                                   |
| **TanStack Query 5**                                     | Datos, caché y paginación              | Paginación sin saltos, prefetch, reintentos y caché persistida para offline ([ADR-0004](docs/adr/0004-datos-offline-first.md)).          |
| **Zustand**                                              | Selección de personajes                | API mínima, selectores atómicos y persistencia ([ADR-0003](docs/adr/0003-estado-zustand-y-context.md)).                                  |
| **Context API**                                          | Preferencias y estado de red           | Estado de infraestructura que cambia poco; no justifica un store.                                                                        |
| **next-intl**                                            | Español (default) e inglés             | Integración con App Router y mensajes tipados ([ADR-0005](docs/adr/0005-i18n-rutas-por-idioma.md)).                                      |
| **Serwist**                                              | PWA y offline                          | Sucesor mantenido de next-pwa, con soporte para Turbopack.                                                                               |
| **Three.js** + React Three Fiber, drei y postprocessing  | Hero 3D                                | Escena declarativa en React, cargada de forma diferida ([ADR-0007](docs/adr/0007-escena-3d-con-fallbacks.md)).                           |
| **Jest** + React Testing Library + MSW + jest-axe        | Tests unitarios y de integración       | Tests que usan la app como una persona, con la red simulada y chequeo de accesibilidad.                                                  |
| **Babel**                                                | Transformación para Jest               | Sólo en tests y paquetes; la app sigue compilando con SWC ([ADR-0008](docs/adr/0008-babel-solo-para-tests.md)).                          |
| **ESLint** + Prettier + Husky + lint-staged + commitlint | Calidad                                | `jsx-a11y` strict, sin textos sin traducir, complejidad máxima de 10 y Conventional Commits.                                             |

## Arquitectura

```
apps/web/                     App Next.js (Vercel, Root Directory = apps/web)
  public/                     Favicon, íconos, OG image, modelo 3D y audio
  src/
    app/[locale]/             Rutas por idioma: home, compare, ~offline y manifest
    components/               Un componente por carpeta (index, tsx, styles.css, test)
    features/
      characters/             API, adapter, tipos y hooks de personajes
      episodes/               API, adapter, hooks y domain/ (compareEpisodes)
    shared/                   hooks, lib (http, query client, seo), providers y shader del portal
    store/                    Zustand: selección y experiencia 3D
    i18n/                     Configuración de next-intl y textos (messages/{es,en}.json)
    proxy.ts                  Detección de idioma
    sw.ts                     Service worker (Serwist)
  test/                       Utilidades de test, MSW y tests de integración
packages/ui/                  @epimultiverse/ui: Button, Badge, Card, EmptyState, Skeleton, Spinner, VisuallyHidden
docs/                         PRD, RFC, ADRs, arquitectura, testing y reporte de accesibilidad
```

### Patrones

- **Service + Adapter**: `charactersApi` y `episodesApi` son el único acceso a la API; los adapters convierten las respuestas al modelo de dominio (`Character`, `Episode`).
- **Dominio puro**: `compareEpisodes(a, b)` devuelve `onlyA`, `shared` y `onlyB` con `Set`, en O(n + m), con 100 % de cobertura.
- **Hooks como fachada**: `useCharacters`, `useEpisodeComparison` y `useCharacterSearch` esconden queries, debounce y paginación.
- **Container / Presentational**: los componentes de `@epimultiverse/ui` y las cards no conocen el store ni la API.
- **Provider pattern**: `AppProviders` compone TanStack Query, preferencias y estado de red.
- **Máquina de estados**: `useExperienceStore` coordina la transición entre la home 3D y la app.

El detalle de cada parte (datos, comparación, interfaz, 3D, búsqueda, idiomas, SEO, PWA, estado y UI kit) está en [`docs/arquitectura.md`](docs/arquitectura.md).

## Accesibilidad

Objetivo WCAG 2.2 AA. Resumen; el checklist completo está en [`docs/a11y-report.md`](docs/a11y-report.md):

- Landmarks, un solo `h1` por página, link "Saltar al contenido" y foco visible de doble color en todos los fondos.
- Todo se puede usar con teclado: grillas como `radiogroup` con flechas, diálogos con foco atrapado que devuelven el foco al cerrarse y pestañas con `role="tablist"`.
- Los cambios importantes se anuncian (`aria-live`): resultados de búsqueda, paso actual y estado de la red.
- Contraste de 4,5:1 o más, también sobre el fondo animado.
- "Reducir movimiento" respeta `prefers-reduced-motion` y se puede cambiar desde el menú de configuración.
- La escena 3D es `aria-hidden` y tiene una descripción en texto.
- axe da 0 violaciones en todas las pantallas; Lighthouse da 100 de accesibilidad.

## Offline

La app es instalable y funciona sin conexión con lo que ya se consultó. Para probarlo:

1. `pnpm build && pnpm start` (el service worker sólo se registra en producción).
2. Abrir http://localhost:3000/es/compare y elegir dos personajes.
3. En DevTools → Network, activar **Offline** y recargar.

La comparación sigue ahí. Lo que nunca se consultó muestra "Esta página todavía no está disponible sin conexión" y se carga solo cuando vuelve la red.

## Testing

| Nivel       | Qué cubre                                                                           | Dónde                                |
| ----------- | ----------------------------------------------------------------------------------- | ------------------------------------ |
| Unit        | Dominio, adapters, stores, hooks y cada componente (con `jest-axe`)                 | `*.test.ts(x)` junto a cada archivo  |
| Integración | La app completa con la red simulada (MSW) y datos reales: 9 escenarios de la CCE-31 | `apps/web/test/integration`          |
| Regresión   | Un test por cada bug encontrado en el sprint                                        | [`docs/testing.md`](docs/testing.md) |
| e2e         | Playwright: pendiente de la épica de QA (CCE-4)                                     | —                                    |

- Los tests buscan por rol y nombre accesible, sin snapshots.
- Umbrales de cobertura: 80 % global y 100 % en `features/episodes/domain`. Hoy la app está en ~90 %.
- **Reportes**: `pnpm test:coverage` deja el reporte HTML en `coverage/lcov-report/index.html`. En CI queda como artifact `coverage` de cada ejecución.

Estrategia completa y utilidades en [`docs/testing.md`](docs/testing.md).

## Checklist de requisitos

**Obligatorios**

- ✅ Personajes paginados en dos secciones, Personaje #1 y Personaje #2 (RF-01). Ver [ADR-0006](docs/adr/0006-selector-en-panel.md).
- ✅ Card con imagen, nombre, status y especie, más el origen (RF-02).
- ✅ Selección única en cada sección; el mismo personaje queda deshabilitado en la otra (RF-03).
- ✅ Tres secciones: Sólo #1, En común y Sólo #2, con la lógica pedida (RF-04, RF-05).
- ✅ Sin resultados hasta elegir los dos, con estado vacío explicativo (RF-06).
- ✅ Repositorio público (RF-07).

**Definidos por el equipo**

- ✅ Deploy en Vercel, con preview por PR.
- ✅ Tests unitarios y de integración con Jest y React Testing Library.
- ⏳ Tests e2e con Playwright (CCE-4).
- ✅ Español e inglés con switch accesible.
- ✅ Accesibilidad WCAG 2.2 AA.
- ✅ PWA instalable y offline.
- ✅ OpenGraph image y favicon. La web no se indexa en buscadores (`robots.txt`, meta `noindex` y `X-Robots-Tag`).

**Nice to have**

- ✅ Hero 3D con Three.js: pistola de portales, espacio y aberración cromática.
- ✅ Animaciones, microinteracciones y transición portal ↔ app.

**Extra mile**

- ✅ Búsqueda por nombre y filtro por status.
- ⏳ Deep link para compartir la comparación (CCE-36).
- ✅ Música de la intro, apagada por defecto.

## Flujo de trabajo

- **Git flow**: `main` (producción) ← `development` (integración) ← una rama por tarea: `tipo/CCE-<n>-descripcion`.
- **Commits**: [Conventional Commits](https://www.conventionalcommits.org/) con la tarea, `feat(CCE-11): ...`, validados por commitlint.
- **pre-commit**: sobre los archivos modificados corre TypeScript, ESLint (sin warnings), los tests relacionados y Prettier.
- **CI** (GitHub Actions, en cada PR y push a `main` y `development`): lint → tipos → formato → tests con cobertura → build de la app → build del paquete de UI. `main` y `development` están protegidas: sin CI verde no se mergea.
- **Vercel**: `main` va a producción, `development` a su dominio y cada PR tiene su preview.
