# CP-161 — Mapa urbano oscuro y corrección de marca

10/12/2026. El usuario rechazó la portada anterior y pidió el mapa de Cochabamba con estética tipo GTA V y más interacción. Se conserva el mapa real de OpenStreetMap con tratamiento monocromático oscuro, sin recursos de Rockstar.

## Marca y acceso

La causa del verde era `.app-public-brand svg`, que pintaba el propio SVG y tapaba el azul del contenedor. Se eliminó esa regla y se creó `BrandLink` compartido en portada, acceso, registro y explorador. Chrome comprobó en 1366/390 px los valores calculados: contenedor `rgb(49,95,134)`, SVG transparente, trazo blanco y padding cero.

Login sin identidad demo preseleccionada; botón para abrir perfiles de prueba bajo demanda. Registro con mostrar/ocultar contraseña y pista del mínimo. Envío con exclusión de doble clic y progreso en el botón. Se retira la espera modal de acceso para conservar contexto/foco. Prueba de registro con API interceptada: conflicto conserva datos, un solo envío por doble clic y éxito posterior. Tres perfiles de demostración reales abiertos por interfaz y sus rutas verificadas.

## Portada

Chrome a 1366×950 y 390×844: búsqueda sin coincidencias y recuperación, filtros de categoría, marcadores reales, iniciar/pausar recorrido de ejemplos, cambio efectivo del reporte seleccionado, guía por pestañas con teclado, menú móvil, movimiento reducido y ausencia de desbordamientos. Sin errores JavaScript. El arrastre móvil puede activarse/desactivarse para facilitar el scroll de página. La atribución de OpenStreetMap se presenta por encima de las sombras del mapa.

Capturas inspeccionadas: primera pantalla en ambos tamaños, acceso, registro, categorías y guía interactiva. El recorrido no empieza automáticamente. Las muestras se identifican como demostración; no implican atención municipal realizada.

## Código

Typecheck, ESLint de los seis componentes/páginas afectados y build web aprobados. Prueba compartida de mapas, contrato público 3/3 y helper de teclado 3/3 aprobados. El aviso anterior de tamaño del bundle continúa. No se modificaron la API ni el cliente Expo. Esta ronda no acredita uso en teléfono físico.

Scripts: `docs/verify-urban-landing-cp161.mjs` y `docs/verify-access-cp161.mjs`. Usan `COCHAYA_PLAYWRIGHT_MODULE` y opcionalmente `COCHAYA_CHROME_PATH` y `COCHAYA_EVIDENCE_DIR`; arrancar antes `node docs/start-local.cjs`. Las altas del registro se interceptan; la prueba de los tres perfiles solo inicia sesión en la demo.
