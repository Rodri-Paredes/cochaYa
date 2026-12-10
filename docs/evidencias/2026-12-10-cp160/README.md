# CP-160 — Identidad de categorías y portada

10/12/2026. Se mantiene el azul tinta elegido por el usuario. Las capturas reales usan datos de demostración.

## Identidad de categorías

Se añadieron 12 iconos SVG propios y una paleta de 10 colores. La administración exige seleccionar icono, permite editar color y muestra el marcador antes de guardar. La API y el modelo validan las opciones; categorías antiguas reciben valores compatibles sin borrado ni migración destructiva. `/api/catalogs/visuals` solo publica código, nombre, icono, color y activo. Los reportes públicos mantienen exactamente sus siete campos.

`npm run test:integration --prefix backend`: **161 comprobaciones aprobadas** en MongoDB temporal aislado. Incluye creación con icono/color, valores arbitrarios rechazados, permisos, lectura pública mínima, edición, persistencia y conflicto de versión. Se compararon en lectura las seis categorías antiguas entre endpoints público y autenticado: identidades coincidentes.

`docs/verify-category-identity.mjs`: API completamente interceptada, a 1366×950 y 390×844. Elegir icono obligatorio, vista previa, payload guardado, recarga, edición, conflicto que conserva identidad, uso en marcador público y formulario ciudadano. Sin desbordamiento ni error JavaScript. Las altas del navegador son datos controlados, no nuevas categorías persistentes.

`npm run test:incident-map --prefix project`: identidad compartida web/Expo, biblioteca y paleta iguales a la API, notificación de cambios, HTML seguro y generación de mapa nativo con icono seleccionado. Contrato público: **3/3** aprobado usando el cargador TypeScript del proyecto.

## Portada y navegación

`docs/verify-landing-cp160.mjs`: Chrome real en ambos tamaños. Marca/CTA, mapa con cuatro ejemplos sintéticos, seis categorías desde el catálogo, menú móvil con Escape, preguntas desplegables y animación por aparición. Con movimiento reducido: secciones visibles sin traslación. Sin desbordamientos ni errores JavaScript. Se inspeccionaron capturas de hero, mapa, pasos, categorías, preguntas y formulario de identidad.

## Compilación

Typecheck web/Expo, ESLint dirigido (cero incidencias), build web y exportación Hermes iOS aprobados. El aviso previo de tamaño del bundle web sigue presente. No se hizo una nueva ejecución física en teléfono.

## Reproducir

Iniciar `node docs/start-local.cjs`. Ejecutar `COCHAYA_PLAYWRIGHT_MODULE=/ruta/a/playwright/index.mjs node docs/verify-landing-cp160.mjs` y el mismo comando con `docs/verify-category-identity.mjs`. Chrome configurable con `COCHAYA_CHROME_PATH`; evidencias con `COCHAYA_EVIDENCE_DIR`.
