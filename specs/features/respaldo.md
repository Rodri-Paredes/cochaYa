# Respaldo y recuperación

## Alcance actual

El respaldo EJSON del prototipo está restringido a bases locales `cochacity_demo` o `cochacity_test*`, crea archivos con permisos privados y no sobrescribe una copia existente. La restauración solo acepta una base vacía con nombre distinto. Se añade un programador diario opcional de instancia única para el entorno local; no configura copias externas ni respaldos diarios de producción.

## Criterios verificables

- Con `BACKUP_SCHEDULE_ENABLED=true`, la API de una sola instancia programa un respaldo local inicial si no hay una copia reciente y repite el proceso cada 24 horas; si una ejecución falla, reintenta al cabo de una hora y mantiene el proceso disponible.
- El programador solo inicia para URI Mongo local `cochacity_demo` o `cochacity_test*` y exige `BACKUP_SINGLE_PROCESS=true`. Durante la copia, pausa y drena el trabajador interno de avisos, rechaza nuevas escrituras HTTP con respuesta reintentable, espera a que finalicen las escrituras iniciadas y solo entonces crea el respaldo; al terminar o fallar, vuelve a aceptar escrituras y reanuda el trabajador.
- El archivo se valida antes de escribirse, se publica de forma atómica con creación exclusiva para no sobrescribir una copia previa y usa permisos privados. Tras una copia nueva aprobada, se conservan por defecto 30 días y solo se eliminan respaldos de cochaYa! que hayan vencido; `BACKUP_RETENTION_DAYS` permite ajustar la ventana entre 1 y 3650 días.
- El programador está deshabilitado por defecto; no debe activarse en una instalación con más de un proceso/API ni escritores directos a MongoDB, porque no coordina otras réplicas, herramientas externas ni el monitor interno de Mongo.
- Un respaldo local contiene colecciones, índices, documentos y referencias GridFS; el archivo se crea con modo privado y la operación falla si ya existe.
- La restauración rechaza destinos ocupados, origen/destino con el mismo nombre e URI remotas; en una base separada recupera documentos, índice geoespacial, credenciales e imagen byte por byte.
- La restauración valida el manifiesto completo antes de crear colecciones; si el respaldo contiene colecciones o índices duplicados, documentos no válidos o campos estructurales incompletos, el destino sigue vacío y se puede reintentar con un archivo válido.
- Si una inserción o creación de índice falla durante la restauración, se eliminan las colecciones creadas por esa ejecución. Si MongoDB no permite completar la limpieza, el error identifica que el destino quedó pendiente de revisión y no debe usarse ni reintentarse a ciegas.
- En una base persistente exclusiva `cochacity_test*`, una incidencia sintética, su historial y su imagen GridFS siguen disponibles por la API después de reiniciar el servidor. La fixture se inserta directamente para aislar persistencia de la disponibilidad del clasificador; la ruta de moderación se cubre por separado en integración.
- Cada ejecución de la prueba de recuperación guarda una evidencia JSON nueva y no reemplaza resultados anteriores.
- La operación diaria programada localmente no demuestra almacenamiento fuera del host ni cumplimiento de RNF-07 (RPO ≤ 24 h, RTO ≤ 4 h); estos requieren infraestructura de piloto y comprobación por separado.

## Verificación

CP-97: aprobaron 18 pruebas específicas de respaldo/pausa (validación 5, calendario/tarea 9 y gate 4), siete suites unitarias backend, integración 115/115, cierre 29/29, GridFS 12 MB, recuperación aislada de 4 colecciones/4 documentos y persistencia API tras reinicio. La recuperación reciente está en [evidencia CP-97](../../docs/evidencias/recuperacion-20261016T201041Z.json). El programador no se activó contra la base de datos local del usuario; el calendario y la tarea se probaron con reloj/temporizador controlados y Mongo temporal. Esto verifica el comportamiento local previsto, no un servicio diario supervisado ni operación en piloto.

`backend/test/recovery.test.js` ejercita restauración con MongoDB temporal aislado; el 16/10/2026 restauró 4 colecciones y 4 documentos y verificó historial, foto GridFS byte por byte, credencial e índice geoespacial ([CP-97](../../docs/evidencias/recuperacion-20261016T201041Z.json), [resultado anterior](../../docs/evidencias/recuperacion-20261016T192823Z.json)). `backend/config/backup-runner.js` requiere URI local permitida y la confirmación de que se detuvo la API. CP-84 valida el manifiesto completo antes de crear colecciones; CP-93 prueba rollback ante fallo de índice y el mensaje de revisión manual cuando Mongo impide la limpieza. CP-97 habilita programación local de manera explícita, con retención y pausa coordinada de la API. La persistencia después de reinicio pasó en Mongo temporal exclusivo. Copia fuera del host, operación diaria supervisada, restauración separada de volumen representativo y metas RPO/RTO siguen pendientes de infraestructura de piloto.
