# Panel técnico: diseño de la bandeja de trabajo

## Dirección visual — 12/10/2026
Skill aplicada: frontend-design (anthropics/skills), junto con cochaya-workflow.
Paleta: azul noche #152b46 para navegación, azul acción #2463eb, fondo #f3f6fa, blanco #ffffff, texto #22334a, ámbar #a15c07 para pendientes. Tipografía local del sistema, títulos con peso 700 y escala 30/24/18/14 px; cifras tabulares. Sin descarga de fuentes externas.

Diseño elegido: bandeja de atención de mantenimiento urbano, alineada a la izquierda, con ficha operativa y evidencia real del reporte como centro visual.

```
Navegación | Mis tareas                  Actualizar
           | [Pendientes] [En curso] [Terminadas]
           | Buscar tareas | Ficha del caso: estado y prioridad
           | Tarjetas      | Fotos / ubicación / cuadrilla
           | seleccionables| Atención: nota, evidencia, acción
           |               | Historial de intervención
```

Revisión previa: se descarta un hero decorativo con estadísticas ficticias. Los contadores son filtros sobre tareas asignadas reales. El énfasis visual se concentra en la ficha de atención; los avisos y estados ayudan a decidir la siguiente acción. La navegación oscura distingue el entorno de trabajo sin cambiar los otros roles.

## Criterios verificables
- CP-154: desde la ubicación de una tarea abierta, «Ver mapa» muestra únicamente el punto de esa incidencia, centrado y con acercamiento suficiente para identificar el lugar; el diálogo indica el título de la tarea y permite volver a su detalle. La acción «Ver mapa» del encabezado conserva el mapa de los resultados de la página actual. La tarea seleccionada debe poder ubicarse aunque no forme parte de la página o filtro visibles. Comprobar ambos accesos en navegador sin exponer casos ajenos.
- CP-153: la bandeja web consulta páginas de 20 resúmenes autorizados, filtra estado, categoría y búsqueda en la API, conserva el detalle y los borradores al paginar y no descarga fotografías ni historial hasta abrir una tarea. La ubicación se abre en un diálogo dentro del panel.
- Mientras la bandeja está visible, web y Expo consultan automáticamente las asignaciones autorizadas cada 10 segundos y al volver a primer plano. La consulta no abre ni sustituye el detalle, no borra borradores, no interrumpe acciones y conserva los datos anteriores ante fallo; mostrar una advertencia recuperable si falla. No se prometen actualizaciones instantáneas ni se permite al técnico acceder a reportes sin asignación.
- Conservar acceso a avisos, perfil, cierre de sesión y menú móvil; indicar sección activa.
- Filtrar tareas por pendientes/en curso/terminadas/todas y buscar título/categoría. Mostrar prioridad, estado, categoría y selección con texto e iconos.
- Conservar selección desde aviso, ubicación OSM, fotografías e historial, inicio de atención, avance y resolución con observación y foto; cierre exclusivo del administrador.
- Formularios solo para pendientes/en curso. Adjuntar hasta tres fotografías, con originales de hasta 50 MB y máximo de 5 MB por archivo preparado, y poder quitar una foto antes de guardar.
- Conservar borrador al cambiar de tarea; evitar doble envío y respuestas de detalle atrasadas. Un fallo no borra el borrador. Borrar el borrador solo al guardar con éxito.
- Explicar junto a los controles qué hace falta para guardar un avance o resolver. Tras guardar un avance, aclarar que sus fotografías quedan en el historial y que para resolver se necesita adjuntar evidencia de cierre; no duplicar una foto sin intervención del técnico.
- En web y Expo, si una tarea cambió desde que se abrió y el servidor rechaza el guardado por conflicto, conservar el borrador y ofrecer “Actualizar caso” para cargar la versión vigente antes de reintentar.
- Estados de carga, vacío, filtro sin coincidencias y fallo con reintento diferenciados. Sin vocabulario rechazado por el usuario.
- Legible a 390 y 1366 px, sin desbordamiento horizontal; foco visible y controles de al menos 44 px para acciones principales.
- Verificar en navegador con datos sintéticos: filtros, selección, borradores, evidencias y recorrido pendiente → en curso → resuelto. No confundir responsive web con prueba nativa del teléfono.
- En Expo, las métricas “Asignadas” y “En atención” del panel técnico son controles accesibles: “Asignadas” muestra y vuelve a mostrar todas las tareas; “En atención” filtra las tareas en curso. Al tocarlas, el filtro se aplica y la vista desplaza la lista de tareas hasta que quede visible; cambiar el color o la selección sin mostrar los resultados no cuenta como respuesta del botón. El mapa y el listado reflejan el mismo filtro, con estado seleccionado y mensaje recuperable/acción para volver a todas cuando no haya tareas en curso. “Avisos nuevos” conserva su navegación/función actual.
- En Expo, la bandeja también filtra pendientes/en curso/terminadas, busca por título o categoría y muestra estado/prioridad en cada tarea. “Ver todas” restablece estado y búsqueda. La ficha mantiene el borrador por incidencia al abrir otra tarea; fallo de guardado o cambio de selección no lo borra.
- Expo admite hasta tres evidencias por intervención; prepara a JPEG las imágenes compatibles de hasta 50 MB antes de enviar como máximo 5 MB cada una. Se pueden retirar antes de guardar y resolver exige observación más al menos una evidencia, igual que web/API.

## Simplificación de la vista — 13/10/2026
- Encabezado, resumen y filtros forman una sola banda de trabajo compacta; evitar tarjetas grandes repetidas para cada estado.
- En escritorio la bandeja y el caso activo tienen jerarquía clara; en móvil aparecen en una columna con el caso activo alcanzable sin perder el filtro ni la tarea seleccionada.
- La acción permitida para el estado actual (iniciar, guardar avance o resolver) destaca; datos secundarios de ubicación/fotografías e historial se agrupan y pueden desplegarse.
- Conservar todos los controles, borradores, navegación desde avisos, estados, requisitos de evidencia y accesibilidad de teclado. No presentar el mismo estado o dato dos veces sin aportar decisión.
- Verificar en Firefox a 1366 y 390 px, incluyendo lista vacía, tarea seleccionada, tarea resuelta y controles desplegables; el objetivo es reducir desplazamiento y densidad, no quitar funciones.

## Resultado

Implementado el 12/10/2026. Build y ESLint aprobados; 16 comprobaciones de Firefox con API sintética, incluyendo borrador, error/reintento, inicio y resolución, y capturas a 1366/390 px. Se verificó además la visualización de tareas existentes de la demo persistente en el navegador integrado, sin modificar sus reportes. En anchos de hasta 760 px la ficha se apila bajo la bandeja. La valoración del usuario y las pruebas físicas siguen pendientes. Evidencia: CP-43.

Actualización 13/10/2026: resumen y filtros compactados; ubicación y acción principal de la tarea se priorizan y el contexto secundario puede desplegarse. Las 17 comprobaciones de CP-53 aprobaron a 1366/390 px, con borradores y flujo de intervención conservados. Falta revisión del usuario y recorrido nativo; ver [matriz](../../docs/TEST-MATRIX.md) y evidencia en `docs/evidencias/2026-10-13/technician-ui.json`.

Paridad Expo 13/10/2026: se añadieron filtros por estado, búsqueda, prioridad, detalle de cuadrilla y borradores por incidencia. Cada borrador admite hasta tres fotos que pueden retirarse y se conserva si falla el guardado o se abre otra tarea. Typecheck y exportación iOS/Android aprobaron en CP-59/60; la interacción, cámara/galería y reintento siguen pendientes de prueba física.

Actualización CP-88, 16/10/2026: al tocar las tarjetas “Asignadas” y “En atención”, Expo selecciona el filtro, limpia una búsqueda anterior y desplaza la bandeja hasta la vista. Los controles tienen una indicación accesible. Typecheck y exportación iOS/Android aprobaron; el comportamiento táctil y el vacío/sin coincidencias siguen pendientes de la ronda física.
