# ADR-0008 · Babel sólo para Jest y paquetes, SWC para la app

**Estado:** Aceptada · CCE-12

## Decisión

`babel.config.js` vive en la raíz del monorepo y lo usan Jest (`babel-jest` con `rootMode: 'upward'`) y los paquetes de `packages/`. En `apps/web` no hay `.babelrc` a propósito.

## Consecuencias

- Next sigue compilando con SWC, que es más rápido y necesario para `next/font`.
- Jest transforma TypeScript y JSX sin configuración extra por paquete.
- Las dependencias que sólo publican ESM (next-intl, three, …) se agregan a `transformIgnorePatterns`.
