# CP-159 — Administración y azul tinta

Fecha local: 10/12/2026. Preferencia final del usuario: azul sobrio, no verde ni el azul brillante anterior. Principal `#315f86`; hover `#254b6b`; navegación oscura y superficies claras.

## Inspección real

`docs/verify-admin-catalogs-real.mjs`: Chrome real a 1366×950 y 390×844, 46 observaciones de rutas públicas, ciudadano, técnico y administrador, incluidos formularios de los tres catálogos. Sin desbordamiento horizontal ni errores JavaScript; sin botones con el azul brillante anterior. Se abrieron y cancelaron formularios sin modificar catálogos persistentes. Capturas de los tres listados y de sus paneles de creación inspeccionadas en ambos anchos.

## Formularios con API controlada

`docs/verify-admin-catalogs-flows.mjs`: 24 comprobaciones en dos anchos con API íntegramente interceptada. Búsqueda y paginación de usuarios, generación de contraseña, versión enviada al editar, conflicto que conserva el formulario, retorno del foco, selección y búsqueda de técnicos, bloqueo de inactivos, limpieza del jefe al retirarlo, doble clic con un solo envío y creación reflejada en lista. Código de categoría estable al editar, sugerencia de código nuevo sin sobrescribir cambios manuales y cancelación de eliminación sin petición. También se verificaron los colores normal/hover exactos de la acción principal. No son altas reales ni pruebas nuevas del servidor.

## Comprobaciones técnicas

- Typecheck web y Expo aprobados.
- Build web y exportación Hermes iOS aprobados; iOS 2752 módulos, 4,3 MB. No es ejecución física en iPhone/Android.
- ESLint de los componentes y pantallas afectados: sin errores; aviso previo de Fast Refresh en el archivo compartido de Button.
- Prueba de identidades y HTML seguro de mapas aprobada; contrato público 3/3 aprobado. Sus colores de categoría/estado no se reasignaron al cambiar acciones.
- `git diff --check` dirigido aprobado; ruta local de usuarios HTTP 200.

## Reproducir

Iniciar `node docs/start-local.cjs`. Con Playwright disponible, usar `COCHAYA_PLAYWRIGHT_MODULE=/ruta/a/playwright/index.mjs node docs/verify-admin-catalogs-real.mjs` y el mismo comando con `docs/verify-admin-catalogs-flows.mjs`. Chrome usa `/opt/google/chrome/chrome`, configurable con `COCHAYA_CHROME_PATH`. Evidencias configurables con `COCHAYA_EVIDENCE_DIR`.
