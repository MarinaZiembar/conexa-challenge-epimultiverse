# Architecture Decision Records

Cada ADR registra una decisión técnica: el contexto, qué se decidió y qué consecuencias tiene. Complementan el [RFC-001](../RFC-001.md), que es el plan aprobado antes de escribir código.

| ADR                                         | Decisión                                                        | Estado   |
| ------------------------------------------- | --------------------------------------------------------------- | -------- |
| [0001](0001-monorepo-y-paquete-ui.md)       | Monorepo pnpm con `@epimultiverse/ui` en Vite library mode      | Aceptada |
| [0002](0002-next-16-turbopack-y-serwist.md) | Next.js 16 con Turbopack y Serwist para Turbopack               | Aceptada |
| [0003](0003-estado-zustand-y-context.md)    | Zustand para la selección y Context API para preferencias y red | Aceptada |
| [0004](0004-datos-offline-first.md)         | TanStack Query offline-first persistido en IndexedDB            | Aceptada |
| [0005](0005-i18n-rutas-por-idioma.md)       | next-intl con rutas `/es` y `/en` y textos sin literales        | Aceptada |
| [0006](0006-selector-en-panel.md)           | Selector de personajes en un panel en lugar de dos grillas      | Aceptada |
| [0007](0007-escena-3d-con-fallbacks.md)     | Escena 3D diferida, con calidad adaptable y fallbacks           | Aceptada |
| [0008](0008-babel-solo-para-tests.md)       | Babel sólo para Jest y paquetes; SWC para la app                | Aceptada |
