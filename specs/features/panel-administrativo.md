# Panel administrativo: consulta paginada

## Alcance (12/10/2026)
Consultar resúmenes desde la API, 20 por página, ordenados por fecha e identificador descendentes. Los indicadores usan los mismos filtros, sobre todos los resultados. El detalle es independiente de la página y se consulta por ID; los enlaces de avisos pueden abrir un caso fuera de la primera página.

## Criterios verificables
- La sesión administrativa puede abrirse también en Expo y mantiene permisos de administrador; la pantalla móvil permite consultar el total/resumen y navegar la bandeja paginada sin cargar todos los casos.
- En Expo, administración puede buscar y filtrar casos, abrir detalle con ubicación, fotos e historial, asignar un técnico activo, cambiar prioridad y registrar decisiones permitidas por estado (rechazar pendientes y validar cierres resueltos), siempre con motivo y control de envío duplicado.
- En Expo, la asignación puede ser individual o por cuadrilla activa; al asignar por cuadrilla solo se ofrecen sus técnicos activos. Para declarar un caso duplicado, se buscan casos de la misma categoría por estado y texto en páginas, excluyendo el propio, y se confirma la decisión con motivo.
- En el selector Expo de caso principal, tocar un estado consulta inmediatamente ese estado desde la página 1; la API excluye el caso actual antes de paginar y calcular el total. Cambiar estado o búsqueda borra una selección previa; navegar páginas conserva el candidato elegido.
- En Expo, cambiar de caso o categoría reinicia la búsqueda de duplicados y no conserva candidatos pertenecientes a la incidencia anterior.
- Guardar únicamente un cambio de prioridad no vuelve a enviar asignaciones sin cambios ni agrega un evento repetido de asignación al historial.
- El cliente móvil no presenta acciones de edición ciudadana ni de técnico a una cuenta administradora; la API sigue siendo la autoridad para rol, estado, asignación, versión y motivo.
- La API no permite dar de baja a un técnico que aún pertenece a una cuadrilla activa o tiene incidencias asignadas en estado pendiente/en atención. Devuelve un conflicto claro y conserva el estado activo; primero se debe retirar de las cuadrillas y reasignar sus tareas abiertas. Una vez resueltas esas dependencias, la baja lógica conserva las referencias históricas y revoca la sesión del técnico.
- Errores y respuestas de conflicto conservan el caso seleccionado y permiten usar una acción visible de actualización para cargar la versión actual y reintentar; en Expo se rotula “Actualizar caso”. Al guardar una decisión, se refrescan detalle, bandeja y resumen.
- Al actualizar el caso tras un conflicto, Expo adopta la versión del servidor, conserva los campos del formulario que el administrador sí cambió y el motivo, y refresca los demás campos desde el caso vigente.
- La administración móvil usa los endpoints existentes y conserva web como flujo completo para búsqueda avanzada por equipos y marcado de duplicados; Expo también ofrece filtro de período para la bandeja y sus indicadores.
- En Expo, administración puede filtrar la bandeja y los indicadores por fecha inicial/final; ambos consultan el mismo período en `America/La_Paz`. El filtro es plegable, mantiene el rango aplicado al cambiar estado/página y ofrece limpiar para volver a todos los períodos.
- Un rango inválido o invertido muestra una explicación junto a los campos y no consulta ni reemplaza los resultados actuales. Respuestas de períodos anteriores no pueden reemplazar una consulta más reciente.
- Anterior/siguiente muestran rango, total y página; no solicitan listados completos.
- Buscar título/descripción (300 ms de espera), estado, prioridad, categoría y fechas reinicia en página 1. Las fechas usan America/La_Paz; un período invertido muestra error sin datos engañosos.
- Respuestas antiguas no sobrescriben resultados o detalles más recientes. Carga, cero resultados y fallo con reintento tienen mensajes distintos.
- Mapa indica que muestra solo la página actual; el detalle elegido sigue disponible al cambiar página.
- Guardar una decisión actualiza la consulta y sus indicadores. Si desaparece la última página, vuelve a la última disponible. Se evita enviar dos decisiones simultáneas.
- Marcar duplicados permite buscar candidatos de la misma categoría en otras páginas sin depender de los filtros del listado; solo pendientes/en progreso y distintos del seleccionado. Se conserva la validación autoritativa del servidor.
- Verificar compilación y recorrido de navegador con datos sintéticos: navegación, filtros, cero resultados, detalle desde enlace, respuesta atrasada, error y recuperación. No equivale a prueba física móvil.
- En pantallas estrechas la lista tiene desplazamiento interno y altura limitada para alcanzar paginación, mapa y detalle sin recorrer veinte tarjetas; los filtros tienen al menos 40 px de alto.
- Los casos finalizados muestran su detalle e historial sin un formulario de gestión que ya no permite acciones.
- Mantener resumen de conteos, búsqueda, filtros, mapa, paginación y gestión existentes, pero presentar una acción principal y una jerarquía de lectura clara.
- Los indicadores y filtros de período/categoría se agrupan en una sección secundaria plegable; filtros frecuentes de texto/estado/prioridad siguen visibles.
- La descarga de indicadores conserva el contenido CSV y usa el nombre `cochaYa!-incidencias.csv` tanto en el navegador como en `Content-Disposition` de la API.
- El navegador inicia la descarga del CSV antes de revocar su URL temporal y luego limpia el enlace y la URL generados.
- La lista y el detalle seleccionado componen la vista principal. El mapa y el historial se consultan bajo demanda, sin ocupar atención antes de ser necesarios.
- Distribuir la gestión por grupos cortos (asignación/equipo, prioridad y decisión), con explicación contextual antes de acciones irreversibles. Conservar controles por estado, permisos, motivos obligatorios y bloqueo de doble envío.
- Verificar Firefox 1366/390 px: orden de lectura, paneles desplegables, paginación, filtros, duplicado, caso finalizado y desbordamiento horizontal. No cambiar contratos ni el orden de precedencia de acciones.
- En una pantalla estrecha, dejar a la vista el motivo y la acción de decisión; asignación, prioridad y búsqueda de duplicados se despliegan al solicitarlas y resumen la configuración actual.

## Verificación

Implementado y verificado el 12/10/2026: 17 comprobaciones de interfaz con Firefox/API simulada y 103 comprobaciones de integración API (incluyen diez de paginación). Compilación y ESLint aprobados. Ver CP-40/41 y sus límites en la matriz.

Actualización 13/10/2026: contadores, filtros secundarios, mapa y contenido del caso se compactaron; motivo/decisión quedan a la vista mientras asignación, prioridad y búsqueda de duplicado se despliegan cuando se requieren. CP-53 pasó 21 comprobaciones en Firefox con API sintética a 1366/390 px; el build y `git diff --check` aprobaron. La validación con el usuario y el teléfono sigue pendiente. Evidencias en `docs/evidencias/2026-10-13/admin-pagination.json` y capturas CP-53; consultar [matriz de pruebas](../../docs/TEST-MATRIX.md).

Actualización 14/10/2026: el flujo equivalente principal se implementó en Expo: bandeja paginada, filtros/búsqueda de texto, indicadores, detalle, asignación individual o por cuadrilla, prioridad, rechazo, validación de cierre y selección paginada de caso principal para duplicados. La web conserva estadísticas/filtros avanzados por período. CP-67 está pendiente; no se ejecutaron typecheck, exportación ni recorrido móvil mientras se termina la funcionalidad.

Actualización 16/10/2026: se corrigió el selector de duplicados Expo. Cambiar entre estados ahora solicita resultados; `excludeId` se aplica en API antes del conteo/paginación y solo se admite para administración; paginar conserva el caso elegido. Los tres casos API de CP-76 aprobaron en la integración de 113 comprobaciones; falta verificar interacción de filtros/selección en Expo.

Actualización 16/10/2026: la gestión móvil ahora construye la petición a partir de los campos que sí cambiaron. Cambiar solo prioridad ya no reenvía técnico/cuadrilla ni añade evento de asignación duplicado. Al pulsar “Actualizar caso”, toma los campos no modificados de la versión actual y conserva los cambios administrativos deliberados y el motivo. Seis pruebas aisladas, typecheck y exportación Android/iOS aprobaron; el conflicto de concurrencia en dispositivo sigue pendiente (CP-67/78).

Actualización 16/10/2026 (CP-100): Expo administra el período desde/hasta en una sección plegable; las fechas se convierten a límites inclusivos de Cochabamba (UTC−04:00) y se envían iguales a la bandeja y a los indicadores. El rango aplicado permanece al cambiar de estado o página; inválidos/invertidos no generan una solicitud ni reemplazan los resultados. Cinco pruebas del cliente, tres de conversión/validación de fechas API, typecheck y exportaciones iOS/Android aprobaron localmente. GitHub Actions aprobó todo el flujo ([CI CP-100](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38964351634)); la revisión táctil y visual en teléfono sigue pendiente.


Actualización 16/10/2026 (CP-111): la respuesta CSV y el atributo de descarga ahora comparten `cochaYa!-incidencias.csv`; la interfaz retrasa un segundo la revocación de la URL temporal y luego retira el enlace. Cierre backend 30/30 y Firefox 149 33/33 aprobaron, incluidos nombre, enlace temporal y orden de limpieza; Firefox usó API sintética e interceptó el clic de descarga, por lo que no acredita un archivo guardado por el navegador. Build web aprobado; evidencia en [CP-111](../../docs/evidencias/2026-10-16/csv-export/resultado.json) y [recorrido Firefox](../../docs/evidencias/2026-10-16/csv-export/ui/admin-pagination.json).
