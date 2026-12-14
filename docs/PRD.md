# PRD — Epimultiverse

> Versionado desde la historia [CCE-6](https://marinaziembar-team.atlassian.net/browse/CCE-6) de Jira. Las decisiones que cambiaron durante el sprint están en los [ADR](adr/).

| Campo    | Valor                                              |
| -------- | -------------------------------------------------- |
| Producto | Epimultiverse                                      |
| Cliente  | Cliente X                                          |
| Owner    | Engineer Manager                                   |
| Estado   | Aprobado para Sprint 1                             |
| Sprint   | Sprint 1 — 14/12/2026 al 28/12/2026 (15 días)      |
| Repo     | `conexa-challenge-epimultiverse` (GitHub, público) |
| Deploy   | Vercel                                             |

## 1. Contexto y problema

Cliente X nos encarga una aplicación web que usa la Rick and Morty API (https://rickandmortyapi.com/) para comparar en qué episodios aparecen dos personajes. El cliente valora especialmente: **funcionalidad, calidad de código, UI/UX, creatividad y testing**, y cualquier funcionalidad adicional suma valor.

El problema de usuario que resolvemos: _"Quiero elegir dos personajes del multiverso y descubrir rápidamente en qué episodios aparece cada uno solo y en cuáles coinciden."_

## 2. Objetivos

1. Cumplir el 100 % de los requisitos obligatorios definidos por Cliente X.
2. Destacar en creatividad con una identidad visual propia ("Epimultiverse") y una experiencia 3D sutil.
3. Ser **accesible** (WCAG 2.2 nivel AA) y **usable sin conexión** (PWA offline-first).
4. Ser **bilingüe**: español (default) e inglés con un switch.
5. Trabajar con prácticas de equipo profesional: arquitectura documentada, testing en pirámide, CI y demo con el cliente.

### No objetivos

- Autenticación, backend propio, favoritos server-side.
- Soportar otras APIs o universos.

## 3. Usuarios

- **Fan de Rick and Morty**: quiere explorar personajes y comparar en qué episodios aparecen.
- **Usuario casual / curioso**: llega por un link compartido y quiere entender la comparación de un vistazo, desde mobile o desktop.

## 4. Requisitos funcionales (obligatorios)

| ID    | Requisito                                                                                                                                                      |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-01 | Listar personajes **paginados** en dos secciones: **Character #1** y **Character #2**.                                                                         |
| RF-02 | Cada personaje se muestra como **Card** con imagen, nombre, **status** y **especie**.                                                                          |
| RF-03 | Se puede seleccionar un personaje en cada sección (selección única por sección).                                                                               |
| RF-04 | Debajo, tres secciones: **Character #1 – Only Episodes**, **Character #1 & #2 – Shared Episodes**, **Character #2 – Only Episodes**.                           |
| RF-05 | _Only #1_: episodios en los que aparece #1 y **no** #2. _Shared_: intersección. _Only #2_: episodios de #2 y **no** #1.                                        |
| RF-06 | **Validación**: las tres secciones de episodios no muestran resultados hasta que estén seleccionados ambos personajes; se muestra un estado vacío explicativo. |
| RF-07 | Repositorio público.                                                                                                                                           |

## 5. Requisitos adicionales (definidos por el equipo)

| ID    | Requisito                                                                   | Prioridad    |
| ----- | --------------------------------------------------------------------------- | ------------ |
| RA-01 | Deploy en Vercel.                                                           | Must         |
| RA-02 | Tests unitarios y de integración con Jest + React Testing Library.          | Must         |
| RA-03 | Tests e2e con Playwright.                                                   | Must         |
| RA-04 | i18n ES (default) / EN con switch accesible y persistente.                  | Must         |
| RA-05 | Accesibilidad WCAG 2.2 AA.                                                  | Must         |
| RA-06 | PWA instalable y funcionamiento offline (app shell + datos ya consultados). | Must         |
| RA-07 | Hero 3D con Three.js (portal), respetando `prefers-reduced-motion`.         | Nice to have |
| RA-08 | Animaciones y microinteracciones.                                           | Nice to have |
| RA-09 | Búsqueda/filtros de personajes, deep link de la selección por URL.          | Extra mile   |
| RA-10 | OpenGraph image y favicon acordes a la estética, en `/public`.              | Must         |

## 6. Requisitos no funcionales

- **Performance**: Lighthouse ≥ 90 en Performance, ≥ 95 en Accessibility, Best Practices y SEO (mobile). LCP < 2,5 s; CLS < 0,1.
- **Accesibilidad**: WCAG 2.2 AA; operable con teclado y lector de pantalla; respeta `prefers-reduced-motion`.
- **Offline**: tras una primera visita, la app abre sin red y muestra los personajes/episodios ya consultados; si algo no está en caché, se informa con un mensaje claro.
- **Compatibilidad**: últimas 2 versiones de Chrome, Firefox, Safari y Edge; mobile first (desde 320 px).
- **Calidad**: TypeScript estricto, ESLint + Prettier sin errores, cobertura ≥ 80 % en lógica de dominio.

## 7. Experiencia de usuario (flujo principal)

1. El usuario entra → ve el hero "Epimultiverse" y las dos grillas de personajes.
2. Navega páginas en cada sección de forma independiente.
3. Selecciona un personaje en #1 → la card queda marcada (visual + `aria-checked`).
4. Selecciona otro en #2 → se calculan y muestran las tres listas de episodios.
5. Puede cambiar la selección en cualquier momento; los resultados se actualizan y se anuncian por `aria-live`.
6. Puede cambiar idioma ES/EN sin perder la selección.

Casos borde: mismo personaje en ambas secciones (se deshabilita en la otra sección), personajes sin episodios compartidos (estado vacío "Estos personajes nunca coincidieron"), error de red (mensaje + reintentar), sin conexión (banner offline).

## 8. Métricas de éxito

- 100 % de RF cumplidos y verificados por e2e.
- 0 violaciones críticas/serias de axe.
- Pipeline de CI en verde en `main`.
- Demo realizada con Cliente X y feedback positivo.

## 9. Dependencias y riesgos

| Riesgo                                      | Mitigación                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Rate limit / caída de la Rick and Morty API | Caché con TanStack Query + service worker; reintentos con backoff.                          |
| Three.js afecta performance                 | Carga diferida (`dynamic import`, `ssr:false`), fallback estático, pausa fuera de viewport. |
| Alcance mayor a lo acordado con Cliente X   | Priorización Must / Nice to have / Extra mile; los extra miles se cortan primero.           |

## 10. Hitos del sprint

- Días 1–2: PRD, RFC, moodboard, setup de repo y CI.
- Días 3–8: funcionalidad core + diseño final.
- Días 9–11: i18n, a11y, PWA, tests.
- Días 12–13: extra miles + e2e + hardening.
- Días 14–15: presentación y demo con Cliente X.
