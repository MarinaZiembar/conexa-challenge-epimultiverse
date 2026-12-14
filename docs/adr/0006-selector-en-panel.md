# ADR-0006 · Selector de personajes en un panel

**Estado:** Aceptada · reemplaza la disposición del PRD §7 · CCE-19, CCE-28

## Contexto

El PRD describía dos grillas paginadas, una para cada personaje, con las tres listas de episodios debajo. En el diseño final de Figma eso dejaba poco espacio para los episodios y duplicaba la grilla en mobile.

## Decisión

- La pantalla tiene tres columnas en desktop: Personaje #1 · En común · Personaje #2. En mobile se usan pestañas.
- El listado paginado vive en un panel (`CharacterPicker`, diálogo modal) que se abre para el slot que se está eligiendo. Cada panel tiene su propia página y su propia búsqueda.
- Al elegir el #1 se abre el panel del #2. Cambiar un personaje mantiene los resultados hasta confirmar.
- Con un solo personaje elegido se muestran sus episodios. La comparación (Sólo #1, En común, Sólo #2) aparece recién con los dos, como pide la validación del PRD (RF-06).
- La card del personaje elegido tiene un único botón, "Cambiar personaje". No hay filtro Sólo/Todos: con los dos elegidos, cada columna muestra sólo los episodios sin el otro.

## Consecuencias

- Se cumplen RF-01 a RF-06 con un layout que entra en una pantalla de 1024 px sin scroll de página.
- Los tests de integración cubren la paginación independiente y la validación con 0 y 1 personaje.
