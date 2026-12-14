# ADR-0005 · next-intl con rutas por idioma

**Estado:** Aceptada · CCE-25

## Decisión

- Rutas `/es` (por defecto) y `/en` con `localePrefix: 'always'`. `src/proxy.ts` redirige desde `/` según la cookie `NEXT_LOCALE` o el idioma del navegador.
- Mensajes en `apps/web/src/i18n/messages/{es,en}.json`, tipados con `AppConfig`: una key inexistente es un error de TypeScript.
- ESLint `i18next/no-literal-string` impide texto escrito a mano en el JSX y en atributos accesibles.
- Un test verifica que las dos traducciones tengan las mismas keys y las mismas variables.
- El cambio de idioma usa View Transitions cuando el navegador las soporta y no hay movimiento reducido.

## Consecuencias

- Cada idioma tiene su URL, su metadata, su `hreflang` y su manifest.
- Los nombres de personajes, episodios y orígenes quedan como vienen de la API. Se traducen el status, las especies más comunes y el origen "unknown".
