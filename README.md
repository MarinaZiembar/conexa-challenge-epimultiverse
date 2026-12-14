# Epimultiverse

Compará en qué episodios coinciden dos personajes del multiverso de Rick and Morty.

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
- **Jest + React Testing Library**, con **Babel** como transformador de los tests (Next sigue compilando con SWC)
- **ESLint + Prettier**, con complejidad máxima de 10 por función
- **Husky + lint-staged** en el pre-commit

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

## Pre-commit

Antes de cada commit se ejecuta, sólo sobre los archivos modificados:

1. Chequeo de tipos de TypeScript
2. ESLint
3. Los tests relacionados con esos archivos (`jest --findRelatedTests`)
4. Prettier

## Git flow

- `main`: producción (Vercel)
- `development`: integración (Vercel)
- Una rama por tarea de Jira: `tipo/CCE-<número>-descripcion-corta` (ej. `feature/CCE-11-setup-proyecto`) con PR hacia `development`.
- Commits con [Conventional Commits](https://www.conventionalcommits.org/): `feat(CCE-11): ...`

## Documentación

- Tablero: Jira · Conexa - Challenge - Epimultiverse
- Diseño: Figma · Conexa - Challenge - Epimultiverse
