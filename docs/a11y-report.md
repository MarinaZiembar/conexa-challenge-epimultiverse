# Declaración de accesibilidad · Epimultiverse

**Objetivo:** WCAG 2.2 nivel AA.
**Estado:** cumple los criterios verificados de forma automática y con teclado. Falta la auditoría manual con lectores de pantalla (ver [Pendiente](#pendiente)).
**Última revisión:** 14 de diciembre de 2026 (CCE-28, rediseño final).

## Cómo se verificó

| Herramienta                                                                                  | Alcance                                                                                                                       | Resultado                     |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `eslint-plugin-jsx-a11y` (strict)                                                            | Todo el código de `apps/web` y `packages/ui`                                                                                  | 0 errores                     |
| `jest-axe`                                                                                   | Un test por componente (app y `@epimultiverse/ui`), incluidos estados de carga, error, vacío y con resultados                 | 0 violaciones                 |
| axe-core en Chrome (`@axe-core/playwright`), reglas WCAG 2.0/2.1/2.2 A y AA + best practices | `/es`, `/en`, `/es/compare`, `/en/compare`: inicio, selector #1 y #2, edición, resultados, sin coincidencias, mobile y tablet | 0 violaciones                 |
| Lighthouse                                                                                   | `/es`, `/es/compare`, `/en/compare`                                                                                           | Accesibilidad 100             |
| Recorrido solo con teclado en Chrome                                                         | Elegir dos personajes y leer los resultados                                                                                   | Completo, sin trampas de foco |
| Reflow                                                                                       | 320 px de ancho y 1280 px con zoom al 200 %                                                                                   | Sin scroll horizontal         |

La auditoría en navegador corrió sobre el build de producción (`next start`), con las respuestas de la API simuladas.

## Recorrido con teclado

1. `Tab` → **Saltar al contenido** (primer elemento de la página). `Enter` lleva el foco al `main`.
2. `Tab` → **Elegir personaje** del slot #1. `Enter` abre el selector (diálogo modal) y el foco pasa al diálogo. `Tab` y `Shift+Tab` quedan dentro del diálogo.
3. `Tab` → primera card. Las flechas, `Inicio` y `Fin` recorren la grilla (un solo elemento en el orden de tabulación). `Espacio` o `Enter` elige.
4. El selector pasa al #2 en el mismo lugar y el foco vuelve al diálogo. La card del #1 está deshabilitada y anuncia "Ya es el #1". El stepper anuncia "Paso 2 de 3".
5. Al elegir el #2, el foco va al resumen ("Rick ⟷ Morty: 12 sólo Rick · 39 juntos · 3 sólo Morty"), que también se anuncia.
6. Las listas con scroll reciben foco, así que se pueden recorrer con el teclado. `Escape` cierra el selector y el foco vuelve al botón que lo abrió. En mobile, las pestañas #1 · En común · #2 se recorren con las flechas.

## Checklist WCAG 2.2 AA

✅ cumple · ➖ no aplica todavía · ⏳ pendiente de verificación manual

### 1. Perceptible

| Criterio                                   | Estado | Cómo                                                                                                                                                                                                                                                            |
| ------------------------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1.1 Contenido no textual                 | ✅     | Las fotos de personajes son decorativas (`alt=""`) porque el nombre está al lado; los íconos de estado tienen `aria-hidden` y van con texto.                                                                                                                    |
| 1.3.1 Información y relaciones             | ✅     | Landmarks `header`, `main`, `footer` y `nav` (paginación); un solo `h1` por página; jerarquía h1 → h2 → h3; listas reales para episodios y para el stepper (`aria-current="step"`); pestañas `tablist` en mobile; `radiogroup` / `radio` para elegir personaje. |
| 1.3.2 Secuencia significativa              | ✅     | El orden del DOM es el visual: #1 → compartidos → #2 también en mobile.                                                                                                                                                                                         |
| 1.3.4 Orientación                          | ✅     | Funciona en vertical y horizontal.                                                                                                                                                                                                                              |
| 1.3.5 Propósito de los campos              | ➖     | No hay formularios con datos personales.                                                                                                                                                                                                                        |
| 1.4.1 Uso del color                        | ✅     | El estado del personaje usa ícono + texto (● Vivo, ✕ Muerto, ? Desconocido); la selección usa ✓ además del color.                                                                                                                                               |
| 1.4.3 Contraste mínimo                     | ✅     | Ver [tabla de contraste](#contraste). Todo el texto ≥ 4,5:1.                                                                                                                                                                                                    |
| 1.4.4 Cambio de tamaño del texto           | ✅     | Unidades `rem`; zoom al 200 % sin pérdida de contenido.                                                                                                                                                                                                         |
| 1.4.10 Reflow                              | ✅     | Una sola columna por debajo de 1024 px; sin scroll horizontal a 320 px.                                                                                                                                                                                         |
| 1.4.11 Contraste de elementos no textuales | ✅     | Bordes de cards 4,4:1, botones y anillo de foco ≥ 3:1.                                                                                                                                                                                                          |
| 1.4.12 Espaciado del texto                 | ✅     | Sin alturas fijas en contenedores de texto; los textos largos hacen salto de línea.                                                                                                                                                                             |
| 1.4.13 Contenido en hover o foco           | ➖     | No hay tooltips ni popovers.                                                                                                                                                                                                                                    |

### 2. Operable

| Criterio                          | Estado | Cómo                                                                                                     |
| --------------------------------- | ------ | -------------------------------------------------------------------------------------------------------- |
| 2.1.1 Teclado                     | ✅     | Todo se usa con teclado (ver recorrido).                                                                 |
| 2.1.2 Sin trampas de foco         | ✅     | El selector no atrapa el foco y se cierra con `Escape`; las listas con scroll se dejan con `Tab`.        |
| 2.1.4 Atajos de una tecla         | ➖     | No hay atajos.                                                                                           |
| 2.2.1 / 2.2.2 Tiempo y movimiento | ✅     | No hay límites de tiempo ni contenido que se mueva solo.                                                 |
| 2.3.1 Tres destellos              | ✅     | Nada parpadea.                                                                                           |
| 2.4.1 Evitar bloques              | ✅     | Link **Saltar al contenido**.                                                                            |
| 2.4.2 Título de la página         | ✅     | Título por página e idioma ("Comparar personajes · Epimultiverse").                                      |
| 2.4.3 Orden del foco              | ✅     | Skip link → header → contenido → footer; al abrir el selector el foco pasa al diálogo.                   |
| 2.4.4 Propósito de los links      | ✅     | "Epimultiverse, ir al inicio", "The Rick and Morty API".                                                 |
| 2.4.6 Encabezados y etiquetas     | ✅     | Cada sección y región tiene nombre ("Sólo Rick Sanchez", "Personaje #1", "Idioma", "Preferencias").      |
| 2.4.7 Foco visible                | ✅     | Anillo de doble color en todos los elementos interactivos.                                               |
| 2.4.11 Foco no oculto             | ✅     | No hay elementos sticky que tapen el foco.                                                               |
| 2.5.3 Etiqueta en el nombre       | ✅     | El nombre accesible incluye el texto visible ("ES Español", "Reducir movimiento").                       |
| 2.5.7 Movimientos de arrastre     | ➖     | No hay arrastre.                                                                                         |
| 2.5.8 Tamaño del objetivo         | ✅     | Todos los controles ≥ 32 × 32 px. El link de la API está dentro de una oración (excepción del criterio). |

### 3. Comprensible

| Criterio                                               | Estado | Cómo                                                                                                                     |
| ------------------------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------ |
| 3.1.1 Idioma de la página                              | ✅     | `<html lang>` cambia con la ruta (`/es`, `/en`).                                                                         |
| 3.1.2 Idioma de las partes                             | ✅     | `lang` en cada opción del selector de idioma y en el nombre de la API.                                                   |
| 3.2.1 / 3.2.2 Al recibir foco o entrada                | ✅     | Recibir foco no cambia nada; elegir un personaje sólo avanza el selector, como indica el stepper.                        |
| 3.2.3 / 3.2.4 Navegación e identificación consistentes | ✅     | Mismo header y controles en todas las páginas.                                                                           |
| 3.2.6 Ayuda consistente                                | ➖     | No hay mecanismos de ayuda.                                                                                              |
| 3.3.1 / 3.3.2 Errores y etiquetas                      | ✅     | Los errores de carga se explican con texto y botón "Reintentar"; el stepper y los slots vacíos indican qué falta elegir. |
| 3.3.7 / 3.3.8 Entrada redundante y autenticación       | ➖     | No hay formularios ni login.                                                                                             |

### 4. Robusto

| Criterio                     | Estado | Cómo                                                                                                                                                                    |
| ---------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1.2 Nombre, función, valor | ✅     | `aria-checked`, `aria-disabled`, `aria-pressed`, `aria-busy` y nombres accesibles en cards, paginación y switches.                                                      |
| 4.1.3 Mensajes de estado     | ✅     | `aria-live` en el resumen de la comparación, el paso actual del stepper, la página actual de la paginación y el aviso de "sin conexión"; `role="alert"` en los errores. |

## Contraste

| Combinación                                              | Relación | Requisito |
| -------------------------------------------------------- | -------- | --------- |
| Texto blanco sobre ink `#333333`                         | 12,6:1   | 4,5:1     |
| Ink sobre verde ácido `#cdff65` (botón primario, badges) | 10,9:1   | 4,5:1     |
| Verde ácido sobre ink (títulos, botón secundario, links) | 10,9:1   | 4,5:1     |
| Verde ácido sobre space `#06080c` (wordmark)             | 17,3:1   | 4,5:1     |
| Ink sobre slot (blanco 22 % sobre grass)                 | 5,8:1    | 4,5:1     |
| Fecha (blanco 70 %) sobre item de episodio               | 5,9:1    | 4,5:1     |
| Borde de card (blanco 50 %) sobre ink                    | 4,4:1    | 3:1       |
| Anillo de foco: ink sobre grass                          | 4,7:1    | 3:1       |
| Anillo de foco: verde ácido sobre ink                    | 10,9:1   | 3:1       |

**Anillo de foco.** Es un `box-shadow` de 3 px ink por dentro y 3 px verde ácido por fuera (`--focus-ring`), con `outline` transparente para el modo de alto contraste de Windows. Sobre cualquier fondo de la app, al menos uno de los dos colores supera 3:1.

## Movimiento

- La app respeta `prefers-reduced-motion`.
- El botón **Reducir movimiento**, dentro del menú de configuración del header, permite cambiarlo a mano. La elección se guarda en el navegador y marca `<html data-reduced-motion="true">`, lo que corta transiciones y animaciones en toda la app.
- Con movimiento reducido, la escena 3D de la home renderiza un solo cuadro fijo, el botón **Comenzar** navega sin el zoom al portal y los contadores muestran el número final sin animar.
- Ninguna animación dura más de 400 ms ni bloquea la interacción. Las transiciones de la home a la app bloquean los clics sólo mientras duran (unos 3 s).
- Nada parpadea.

## Sin conexión

- El aviso "Estás sin conexión" usa `role="status"`, así que los lectores de pantalla lo anuncian.
- Cuando una lista o comparación no está guardada, el mensaje "Esta página todavía no está disponible sin conexión" también es un `role="status"`. Se reemplaza solo por el contenido cuando vuelve la red.
- El aviso de nueva versión es un `role="status"` con un botón **Recargar**. Nunca recarga sin que la persona lo pida.

## Pendiente

- ⏳ **Auditoría con lectores de pantalla.** Falta hacer el recorrido con VoiceOver (macOS / iOS) y NVDA (Windows) y anotar acá lo que se encuentre. Lo automático y el recorrido con teclado ya están verificados.
- ✅ **Canvas 3D de la home (CCE-33).** El canvas tiene `aria-hidden` y la escena se describe en un texto visualmente oculto. El botón **Comenzar** es el camino accesible; la pistola es un atajo para mouse y touch.
- **Limitación conocida.** Si el sistema pide reducir movimiento y la persona desactiva el botón, algunos componentes siguen sin animación, porque también respetan la media query del sistema. El cambio en esa dirección es más conservador.

## Contacto

Si encontrás una barrera de accesibilidad, abrí un issue en el repositorio describiendo la página, el navegador y el lector de pantalla que usaste.
