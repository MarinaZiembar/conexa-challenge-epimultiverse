# ADR-0007 · Escena 3D diferida, con calidad adaptable y fallbacks

**Estado:** Aceptada · CCE-33, CCE-34

## Contexto

El hero 3D (pistola de portales, espacio con estrellas y aberración cromática) no puede afectar el LCP ni trabar computadoras modestas.

## Decisión

- La escena se importa con `next/dynamic` (`ssr: false`) después de montar la página. El título es el LCP.
- Modelo GLB comprimido con meshopt (de 1,34 MB a 316 KB), sin texturas, y precacheado para offline.
- DPR máximo de 1,5 y calidad inicial según núcleos, memoria y ancho de pantalla.
- `PerformanceMonitor` empieza a medir 2 s después de cargar y, si los cuadros caen, baja la calidad: primero saca el polvo estelar, después nebulosas y resolución. Nunca congela la escena.
- Sin WebGL o con un renderer por software (SwiftShader, llvmpipe) queda el fondo estático de CSS.
- Con movimiento reducido se dibuja un solo cuadro y la navegación no hace zoom.
- La transición entre home y app avanza por cuadro con un paso máximo, así un cuadro lento no la saltea.

## Consecuencias

- Lighthouse mobile en la home: performance 98, LCP 1,1 s y CLS 0.
- El canvas es `aria-hidden` y hay una descripción en texto. "Comenzar" es el camino accesible.
