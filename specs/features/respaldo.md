# Respaldo y recuperación

## Alcance actual

El respaldo EJSON del prototipo está restringido a bases locales `cochacity_demo` o `cochacity_test*`, requiere pausar escrituras de la API y crea el archivo con permisos privados sin sobrescribir uno existente. La restauración solo acepta una base vacía con nombre distinto. Estas herramientas no configuran respaldos diarios de producción.

## Criterios verificables

- Un respaldo local contiene colecciones, índices, documentos y referencias GridFS; el archivo se crea con modo privado y la operación falla si ya existe.
- La restauración rechaza destinos ocupados, origen/destino con el mismo nombre e URI remotas; en una base separada recupera documentos, índice geoespacial, credenciales e imagen byte por byte.
- La restauración valida el manifiesto completo antes de crear colecciones; si el respaldo contiene colecciones o índices duplicados, documentos no válidos o campos estructurales incompletos, el destino sigue vacío y se puede reintentar con un archivo válido.
- Si una inserción o creación de índice falla durante la restauración, se eliminan las colecciones creadas por esa ejecución. Si MongoDB no permite completar la limpieza, el error identifica que el destino quedó pendiente de revisión y no debe usarse ni reintentarse a ciegas.
- En una base persistente exclusiva `cochacity_test*`, una incidencia sintética, su historial y su imagen GridFS siguen disponibles por la API después de reiniciar el servidor. La fixture se inserta directamente para aislar persistencia de la disponibilidad del clasificador; la ruta de moderación se cubre por separado en integración.
- Cada ejecución de la prueba de recuperación guarda una evidencia JSON nueva y no reemplaza resultados anteriores.
- El proceso operativo diario, retención, almacenamiento fuera del host y cumplimiento de RNF-07 (RPO ≤ 24 h, RTO ≤ 4 h) requieren infraestructura de piloto y comprobación por separado.

## Verificación

`backend/test/recovery.test.js` ejercita restauración con MongoDB temporal aislado; el 16/10/2026 restauró 4 colecciones y 4 documentos y verificó historial, foto GridFS byte por byte, credencial e índice geoespacial ([evidencia](../../docs/evidencias/recuperacion-20261016T192823Z.json)). `backend/config/backup-runner.js` requiere URI local permitida y confirmación de escrituras pausadas. CP-84 valida el manifiesto completo antes de crear colecciones; CP-93 prueba rollback ante fallo de índice y el mensaje de revisión manual cuando Mongo impide la limpieza. Una base temporal de memoria no acredita persistencia de reinicio; esa prueba requiere un MongoDB persistente de pruebas separado. La operación diaria, retención y metas RPO/RTO siguen pendientes de infraestructura de piloto.
