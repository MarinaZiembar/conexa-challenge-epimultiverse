# ADR-0003 · Zustand para la selección, Context API para preferencias y red

**Estado:** Aceptada · CCE-16, CCE-33

## Contexto

Hay tres tipos de estado de cliente:

- la selección de personajes, que se lee desde muchos componentes y se persiste;
- las preferencias (movimiento reducido) y el estado de red, que cambian poco;
- la máquina de estados de la transición 3D.

## Decisión

- **Zustand** para la selección (`selection.store.ts`), con `persist` en `localStorage`, versión y `migrate`. Se rehidrata en el cliente (`skipHydration`) para no romper la hidratación del HTML del servidor.
- **Zustand** también para la experiencia (`experience.store.ts`): fases `home → entering → app → leaving` y el estado del overlay. La comparten la escena 3D, el overlay, el header y la ventana de la app.
- **Context API** para `PreferencesProvider` y `NetworkStatusProvider`.
- Selectores atómicos (`useCharacter1`, `useBothSelected`, …) para evitar renders de más.

## Consecuencias

- Cambiar de idioma no pierde la selección, porque el store vive fuera del árbol de next-intl.
- Los tests resetean los stores después de cada caso (`test/reset-stores.ts`).
- Un selector que devuelva un objeto nuevo en cada render genera un loop. Pasó con el stepper y tiene un test de regresión.
