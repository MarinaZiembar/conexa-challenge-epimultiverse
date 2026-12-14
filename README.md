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

| Comando              | Qué hace                                    |
| -------------------- | ------------------------------------------- |
| `pnpm install`       | Instala dependencias y activa los git hooks |
| `pnpm dev`           | Servidor de desarrollo en `localhost:3000`  |
| `pnpm build`         | Build de producción                         |
| `pnpm start`         | Sirve el build de producción                |
| `pnpm lint`          | ESLint                                      |
| `pnpm typecheck`     | Chequeo de tipos de TypeScript              |
| `pnpm test`          | Tests con Jest + React Testing Library      |
| `pnpm test:coverage` | Tests con reporte de cobertura              |
| `pnpm format`        | Formatea con Prettier                       |

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 4** con los tokens del diseño en `apps/web/src/app/globals.css`
- **Unbounded** como tipografía, servida localmente con Fontsource (funciona offline)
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
    public/               Favicon, íconos y imagen OpenGraph
    src/
      app/                Rutas, layout y estilos globales
      components/         Un componente por carpeta
packages/                 Paquetes compartidos del monorepo
```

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

- **GitHub Actions** (`.github/workflows/ci.yml`) en cada PR y push a `main` / `development`: lint → tipos → formato → tests con cobertura → build. El reporte de cobertura queda como artifact.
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
