# Mapa de incidencias de Cochabamba

**Estado:** implementado y verificado en API/web; usuario confirmó cuatro marcadores y límite de zoom en iPhone 17 el 9 de octubre de 2026. El resto del recorrido móvil sigue pendiente.

## Comportamiento

La landing web y móvil muestra cuatro reportes sintéticos `[DEMO]` con estado y categoría. Tras iniciar sesión, cada rol ve en el mapa solamente los casos autorizados. El usuario puede acercar, tocar marcadores y elegir un punto dentro de la zona para un reporte. El mapa limita arrastre y alejamiento a la cobertura urbana de la demostración. GPS, selección manual y API rechazan nuevas coordenadas fuera de ella con un mensaje claro.

La cobertura rectangular operativa es latitud **-17.46 a -17.33** y longitud **-66.23 a -66.09**. Sirve para delimitar la demo y **no** representa la frontera oficial del municipio. Si el proyecto requiere un límite oficial, se debe obtener y validar una geometría administrativa autorizada antes de reemplazar este criterio.

## Criterios de aceptación

**CP-154 (02/12/2026):** En la ficha técnica, abrir el mapa de una incidencia centra su coordenada y muestra solo ese marcador con un acceso directo al detalle. El botón del encabezado mantiene los marcadores de la página consultada; cambiar entre ambos modos no conserva un centro o marcador incorrecto.

**CP-153 (30/11/2026):** Para ciudadanos autenticados, el mapa de sus reportes se abre desde «Mis reportes» en un diálogo y muestra solo la página visible. La ruta anterior `/map` redirige al mismo diálogo. El mapa público de demostración `/mapa` conserva su recorrido independiente y no expone reportes privados.

Si el proveedor externo rechaza las teselas del mapa en ese diálogo, la pantalla informa que el fondo no está disponible y conserva visibles los puntos de la página; no presenta el fondo vacío como un mapa completo.

1. Sin sesión, el mapa muestra cuatro casos `[DEMO]` y ningún autor, foto ni historial privado en la respuesta pública.
2. En web a 1366 y 390 px, el mapa tiene marcadores, atribución OpenStreetMap, zoom mínimo activo y no causa desborde horizontal.
3. En iPhone 17 con Expo Go, aparecen cuatro marcadores y el zoom se detiene en el límite. Confirmado por el usuario.
4. Crear reporte o buscar coincidencias con latitud -17.50 devuelve HTTP 400. Un punto del centro de Cochabamba se acepta.
5. Los mapas de landing, panel, administración, indicadores y selector usan la misma cobertura; los marcadores fuera del área no se dibujan.
6. En `/map`, los marcadores distinguen visualmente los estados y su popup muestra título, estado, categoría y fecha en una jerarquía legible.
7. El popup ofrece una acción para abrir el reporte en su detalle de cochaYa! mediante el enlace autorizado existente; la vista responsive mantiene visible el mapa y no desborda en móvil.
8. Desde la landing, “Mapa” y “Explorar el mapa” abren `/mapa` como vista pública amplia, sin pedir autenticación; “Volver a portada” regresa a `/`. El mapa público mantiene solo datos sintéticos, sus popups y la cobertura existente.

**Verificación CP-125 (18/10/2026):** los criterios 6 y 7 pasaron en Firefox con API sintética: colores por estado, título/categoría/fecha, contraste y texto de la acción, apertura del detalle autorizado en `/my-reports?incident=<id>` y ancho móvil de 390 px sin desbordamiento. No valida una sesión real ni Safari/Chrome físicos. [Captura del popup móvil](../../docs/evidencias/2026-10-18T213107918Z/tema/citizen-city-map-popup-390.png) y [resultado completo](../../docs/evidencias/2026-10-18T213107918Z/tema/resultado.json).

**Verificación CP-126 (18/10/2026):** el criterio 8 pasó en Firefox: ambos enlaces de la landing abren `/mapa` sin sesión, se ven los cuatro puntos sintéticos, sus popups responden y el enlace de regreso vuelve a portada. A 390 px no hay desbordamiento. [Capturas de la vista pública](../../docs/evidencias/2026-10-18T224747759Z/tema/) y [resultado](../../docs/evidencias/2026-10-18T224747759Z/tema/resultado.json).

**Evidencia anterior:** [matriz CP-37 y CP-38](../../docs/TEST-MATRIX.md), capturas en `docs/evidencias/2026-10-09/`, suite de integración de 86 comprobaciones.


## CP-158 — Categoría y estado distinguibles (10-12-2026)

- Color e icono identifican la categoría de cada marcador; una insignia con símbolo independiente identifica el estado. La leyenda explica ambas lecturas y muestra únicamente categorías/estados presentes.
- Agua, alumbrado, áreas verdes, limpieza, baches e infraestructura conservan una identidad estable en portada, explorador, mapas de ciudadanos, técnicos y administración. Las categorías de catálogo adicionales tienen un estilo determinista y su nombre visible.
- Cada marcador admite teclado, etiqueta accesible con título/categoría/estado, y selección visible. El detalle muestra el estado completo y el paso del proceso sin confundir finalización técnica con cierre administrativo. Rechazados y duplicados no aparecen como completados.
- Los filtros de categoría y estado se combinan con búsqueda, sincronizan mapa/lista y permiten limpiar la consulta. Sin resultados y fallos de mapa tienen un mensaje recuperable.
- Diseño legible a 390 y 1366 px sin desbordamiento horizontal, tipografía coherente y sin animación decorativa. El movimiento de selección respeta la preferencia de movimiento reducido.
- Se conserva la lista pública de siete campos autorizados y el aviso de demostración. No se agregan datos privados ni se cambian permisos o estados del servidor.
- Verificar compilación, contrato público, estilos estables ante estados desconocidos y navegación real con filtros y selección; registrar evidencias y límites de la comprobación.

- Encuadre inicial con margen para todos los puntos y zoom mínimo 13 en público y diálogos; el detalle individual conserva zoom 17. La leyenda permanece visible al abrir el avance.
- Expo conserva las identidades y el WebView escapa datos de servidor, inserta texto con `textContent` y valida el identificador antes de abrir el detalle. La exportación iOS se verifica separadamente de una prueba física.
