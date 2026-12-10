# CP-158 — Mapas por categoría y estado

Fecha local: 10/12/2026. Se usa la base local de demostración; las capturas no acreditan intervenciones municipales reales.

## Verificación web

Chrome real: 1366×950 y 390×844; 12 observaciones de portada, explorador, restauración de filtros y mapas ciudadano, técnico y administrativo. Selección con teclado, combinación de categoría/estado/búsqueda, recuperación de consulta vacía, etiquetas accesibles, ubicación individual técnica y tamaño del diálogo. La leyenda permanece dentro del panel al seleccionar un reporte. Sin desbordamiento horizontal ni errores de JavaScript. Capturas inspeccionadas de escritorio, móvil, selección, mapas autenticados y HTML del WebView.

- `npm run build --prefix project`: aprobado; aviso previo de tamaño del bundle principal, sin error de compilación.
- `npm run test:incident-map --prefix project`: seis categorías y estados, nombres españoles, identidad estable, estados desconocidos, HTML seguro y coherencia web/Expo.
- `cd project && node --import ./test/register-typescript.mjs test/public-explorer.test.mjs`: 3/3 aprobadas. El Node de este equipo carece de soporte nativo para retirar tipos; el cargador de prueba utiliza TypeScript instalado en el proyecto.
- Typecheck web y ESLint dirigido a los ocho archivos TypeScript afectados: aprobados.
- `git diff --check` dirigido: aprobado. `/mapa`: HTTP 200.

## Verificación Expo

Dependencias instaladas desde el lockfile, sin scripts de instalación. `npm run typecheck --prefix mobile` aprobado. `cd mobile && node node_modules/expo/bin/cli export --platform ios --output-dir /tmp/cochaya-expo-cp158`: aprobado, 2752 módulos, bundle Hermes iOS de 4,3 MB.

`native-html.json` corresponde a un conjunto explícito de prueba de seis categorías y seis estados, incluido texto hostil: selección mediante puente WebView, dos símbolos por marcador, etiquetas accesibles y texto insertado sin ejecutar HTML. Es una comprobación del HTML real del mapa en Chrome a 390/1366 px; no sustituye la ejecución de React Native en iPhone o Android.

## Reproducir la inspección

Ejecutar desde la raíz con el módulo Playwright disponible: `COCHAYA_PLAYWRIGHT_MODULE=/ruta/a/playwright/index.mjs node docs/verify-map-ux.mjs`. Chrome usa `/opt/google/chrome/chrome` o `COCHAYA_CHROME_PATH`. Iniciar antes `node docs/start-local.cjs`.

HTML nativo: `COCHAYA_PLAYWRIGHT_MODULE=/ruta/a/playwright/index.mjs node --import ./project/test/register-typescript.mjs docs/verify-native-map-html.mjs`.
