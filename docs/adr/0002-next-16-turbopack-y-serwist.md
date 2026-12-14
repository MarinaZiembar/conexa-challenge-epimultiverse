# ADR-0002 · Next.js 16, Turbopack y Serwist para Turbopack

**Estado:** Aceptada · reemplaza parcialmente al RFC-001 §2 · CCE-11, CCE-27

## Contexto

El RFC proponía Next.js 15 y `@serwist/next`. Al iniciar el proyecto la versión estable era Next.js 16, que usa Turbopack por defecto en `next build`. `@serwist/next` depende de webpack.

## Decisión

- Next.js 16 (App Router) con Turbopack en desarrollo y build.
- PWA con `@serwist/turbopack`: el worker (`src/sw.ts`) se compila desde un route handler (`src/app/serwist/[path]/route.ts`) y se sirve en `/serwist/sw.js`.
- El middleware de next-intl vive en `src/proxy.ts`, el nombre que usa Next 16.

## Consecuencias

- Builds más rápidos y sin configuración de webpack.
- El precache se declara a mano (`additionalPrecacheEntries`): páginas por idioma, manifests, páginas offline y el modelo 3D.
- El worker sólo se registra en producción; para probarlo hay que usar `pnpm build && pnpm start`.
