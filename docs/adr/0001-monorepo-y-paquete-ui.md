# ADR-0001 · Monorepo pnpm con paquete de UI en Vite

**Estado:** Aceptada · CCE-11, CCE-14

## Contexto

El RFC dejó abierta una pregunta: ¿Vite se usa para compilar el paquete de UI o sólo como playground? La app y los componentes base tenían que evolucionar juntos, sin publicar versiones en cada cambio.

## Decisión

- Monorepo con pnpm workspaces: `apps/web` (Next.js) y `packages/ui` (`@epimultiverse/ui`).
- Vite cumple los dos roles: `pnpm ui:dev` levanta un playground y `pnpm ui:build` genera ESM, tipos y `styles.css` en library mode.
- La app consume el paquete desde el código fuente (`workspace:*` + `transpilePackages`), así no hace falta compilarlo para desarrollar.
- ESLint y Jest se configuran una vez en la raíz, con un proyecto de Jest por paquete.

## Consecuencias

- Un solo `pnpm install`, `lint`, `test` y CI para todo.
- El CI compila el paquete en cada PR para asegurar que sigue siendo publicable.
- Los componentes del paquete no conocen next-intl ni el store: reciben todo por props.
