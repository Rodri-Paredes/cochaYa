# Mis reportes: lista, detalle e historial

La vista `/my-reports` permite al ciudadano consultar únicamente los reportes que la API autoriza, filtrar la lista localmente y abrir el detalle con su historial. La actualización manual y automática cada 30 segundos no debe hacer que una respuesta antigua reemplace una selección más reciente. Un enlace con `?incident=<id>` abre el detalle solo si ese registro aparece en la lista autorizada. Ante un error de red, se conserva la información ya cargada y se ofrece reintento.

## Criterios de aceptación

- [x] La primera carga consulta el resumen autorizado y abre el incidente solicitado por URL solo después de confirmar que figura en esa lista.
- [x] Al abrir dos detalles seguidos, únicamente se muestra el último seleccionado aunque la respuesta anterior llegue después.
- [x] Las actualizaciones manuales y periódicas aplican solo la respuesta más reciente; el sondeo se pausa mientras la pestaña está oculta.
- [x] Un fallo de lista conserva la lista válida ya mostrada; un fallo de detalle conserva la lista, presenta un aviso y permite reintentar sin enseñar como actual el detalle anterior.
- [x] El filtro por estado y la búsqueda de título siguen operativos mientras se actualizan datos.
- [x] No se solicitan detalles de identificadores que no estén en la lista autorizada.
- En Expo, los reportes se pueden buscar por título y filtrar por todos los estados que maneja la API; los filtros y la búsqueda no cambian los datos de detalle autorizados ni el historial.

Estado: implementado y verificado en Firefox con API sintética. Expo incorpora controles de estado y búsqueda en la lista ciudadana; su interacción en teléfono y con cuentas reales queda pendiente.
