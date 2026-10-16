# Protocolo de carga y rendimiento

## Requisito

RNF-01 del documento integrado requiere 10.000 incidencias, 30 usuarios concurrentes, p95 del listado de API ≤ 2.000 ms y p95 de la consulta geoespacial ejecutada en servidor ≤ 250 ms. La consulta se mide por separado y no debe transferir fotografías.

## Criterios de aceptación

- Crear un conjunto aislado de 10.000 incidencias sintéticas sin fotografías ni datos personales, con índice geoespacial inicializado.
- Mantener 30 trabajadores virtuales activos por escenario; calentar cada escenario 120 segundos y medir después 600 segundos estables.
- Medir por separado el listado paginado de 30 resúmenes, la ruta HTTP de proximidad como diagnóstico y la consulta geoespacial directa del servidor.
- Registrar inicio, duración, trabajadores, solicitudes, errores, p95, máximo, recuento de registros, versiones/runtime/host y si se siguió exactamente el protocolo requerido.
- El listado debe cumplir p95 ≤ 2.000 ms; la consulta geoespacial directa p95 ≤ 250 ms; no debe haber errores en calentamiento ni medición.
- Una ejecución con tiempos, concurrencia o cantidad de datos modificados se etiqueta como exploratoria y no satisface RNF-01.
- Guardar cada resultado en un JSON nuevo con nombre único; nunca sobrescribir la evidencia histórica.

## Ejecución

El ejecutor es `backend/test/performance.test.js`, con configuración completa por defecto. Se puede reducir duración/carga para una comprobación exploratoria usando `PERF_USERS`, `PERF_RECORDS`, `PERF_WARMUP_MS` y `PERF_MEASURE_MS`; esa salida debe quedar marcada como no concluyente para la tesis. La medición completa dura aproximadamente 36 minutos porque aplica calentamiento y ventana estable a tres escenarios independientes.

No ejecutar hasta la ronda final acordada. La medición anterior de 300 solicitudes por escenario queda como referencia histórica, no como evidencia de cumplimiento.

## Resultado del 16/10/2026

CP-33 completó el protocolo en Node 24.14.1 y un AMD Ryzen 5 5500U, con MongoMemoryServer aislado, 10.000 incidencias, 30 usuarios, calentamiento de 120 s y medición de 600 s en cada escenario, sin fotografías ni datos personales. Listado API: p95 314,1 ms en 68.008 solicitudes; proximidad HTTP: p95 81,9 ms en 279.755; consulta geoespacial directa del servidor: p95 28,9 ms en 1.095.070; cero errores. Cumple las metas del prototipo en el entorno local medido. Repetir si se cambia la infraestructura del piloto. Evidencia completa: `docs/evidencias/rendimiento-20261016T165809Z.json`.
