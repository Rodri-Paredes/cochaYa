# Mis reportes: lista, detalle e historial

La vista `/my-reports` permite al ciudadano consultar únicamente los reportes que la API autoriza, filtrar la lista localmente y abrir el detalle con su historial. La actualización manual y automática cada 30 segundos no debe hacer que una respuesta antigua reemplace una selección más reciente. Un enlace con `?incident=<id>` abre el detalle solo si ese registro aparece en la lista autorizada. Ante un error de red, se conserva la información ya cargada y se ofrece reintento.

## Criterios de aceptación

### Mejora de experiencia CP-155 (02/12/2026)

- En la vista web estrecha, búsqueda, categoría y estado se leen sin superponerse; ambos filtros conservan sus etiquetas y funcionan de forma independiente. Las acciones de mapa, actualización y nuevo reporte mantienen objetivos táctiles de al menos 44 px y no desbordan a 390 px.
- El detalle muestra de inmediato el estado actual con una explicación breve y la fecha del último cambio cuando existe. El historial presenta primero el cambio más reciente sin alterar los eventos guardados ni atribuir acciones inexistentes.
- La ubicación del reporte se encuentra sin abrir «Datos del reporte»: un botón abre en diálogo el mapa centrado solo en ese incidente, incluso si ya no aparece en la página o el filtro actuales. El mapa general de la barra conserva los puntos de la página.
- La fotografía principal aprovecha el ancho disponible en móvil y escritorio sin deformarse; el detalle conserva acceso a las imágenes completas, historial, evidencias y referencia técnica.
- Comprobar lista y detalle a 390 y 1366 px, navegación de regreso, ambos mapas, filtros, foco de teclado y ausencia de errores de consola. No atribuir esta verificación web a Expo o teléfonos físicos.

### Ampliación CP-153 (30/11/2026)

- La lista ciudadana consulta resúmenes por páginas de 20 y aplica búsqueda, estado y categoría en el servidor; los controles indican el total y permiten navegar sin descargar todo el historial.
- «Ver mapa» abre un diálogo dentro de «Mis reportes», solo bajo demanda. Muestra los puntos de la página actual y permite abrir su detalle sin navegar a otra ruta. El texto aclara que representa la página visible.
- Un enlace autorizado `?incident=id` puede abrir su detalle aunque el caso no esté en la página actual, sin exponer datos de otro ciudadano; el servidor conserva el control de permisos.

- [x] La primera carga consulta el resumen autorizado y abre el incidente solicitado por URL solo después de confirmar que figura en esa lista.
- [x] Al abrir dos detalles seguidos, únicamente se muestra el último seleccionado aunque la respuesta anterior llegue después.
- [x] Las actualizaciones manuales y periódicas aplican solo la respuesta más reciente; el sondeo se pausa mientras la pestaña está oculta.
- [x] Un fallo de lista conserva la lista válida ya mostrada; un fallo de detalle conserva la lista, presenta un aviso y permite reintentar sin enseñar como actual el detalle anterior.
- [x] El filtro por estado y la búsqueda de título siguen operativos mientras se actualizan datos.
- [x] No se solicitan detalles de identificadores que no estén en la lista autorizada.
- [x] En escritorio, la lista y el reporte seleccionado se presentan en una vista maestra-detalle; abrir un reporte no desplaza el detalle al final de todos los resultados.
- [x] En móvil, abrir un reporte presenta su detalle como una vista enfocada con una acción clara para volver a la lista; no hay desbordamiento horizontal.
- [x] La lista prioriza título, estado y fecha; no repite identificadores largos en cada elemento. El detalle conserva la descripción, las fotografías y el Historial.
- [x] Cuando no hay selección, el panel de detalle explica cómo abrir un reporte; carga, error y lista vacía se entienden sin confundirlos entre sí.
- En Expo, los reportes se pueden buscar por título y filtrar por todos los estados que maneja la API; los filtros y la búsqueda no cambian los datos de detalle autorizados ni el historial.
- En el panel ciudadano web, el contador que suma reportes recibidos y en proceso se identifica con ambos estados; el texto de registro no sugiere que la foto y ubicación sustituyen al título y la descripción obligatorios.

Estado: lista y detalle web implementados y verificados en Firefox con API sintética; Expo incorpora controles de estado y búsqueda en la lista ciudadana. La prueba de esta presentación en teléfonos y con cuentas reales queda pendiente.
