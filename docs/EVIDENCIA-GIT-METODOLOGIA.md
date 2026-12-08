# Evidencia retrospectiva de gestión y desarrollo

Registro preparado el 13 de noviembre de 2026 a partir de fuentes existentes del proyecto. Esta relación permite rastrear actividades y comprobaciones; no documenta por sí misma reuniones, ceremonias Scrum ni fechas de sprints.

## Trabajo y seguimiento

- El backlog archivado en `docs/evidencias/2026-11-11-capturas-gestion/backlog.md` recoge tareas priorizadas, criterios y estado de verificación.
- El 11 de noviembre de 2026 se organizó en GitHub Projects una vista de 22 tareas con columnas Pendiente, Verificación y Completado. La captura y la procedencia están en `docs/evidencias/2026-11-11-capturas-gestion/registro-github-projects.json`. El tablero se creó en esa fecha; no acredita uso anterior.
- Las capturas de tres tarjetas y su registro están en `docs/evidencias/2026-11-11-capturas-gestion/registro-capturas-tarjetas.json`.

## Cambios y pruebas en Git

| Fecha del commit | Cambio registrado | Identificador |
|---|---|---|
| 16/10/2026 | Validación de respuestas de reportes cercanos | `6949c4d` |
| 16/10/2026 | Recuperación del selector de fotos móvil | `1ab219d` |
| 16/10/2026 | Corrección de importaciones ESM en web | `c10fd40` |
| 17/10/2026 | Prueba de idempotencia concurrente | `ac7aad3` |
| 17/10/2026 | Prueba de aislamiento de claves entre cuentas | `4eed0ca` |

Estos identificadores pueden inspeccionarse con `git show --stat <identificador>`; el historial archivado y sus mensajes están en `docs/evidencias/2026-11-11-capturas-gestion/git-log.txt`. Los commits demuestran cambios registrados, no la realización de reuniones ni la duración de una iteración.

## Organización retrospectiva con elementos Scrum y Kanban

Esta agrupación se elaboró el 13 de noviembre de 2026 a partir de los registros anteriores; no define sprints históricos ni atribuye reuniones.

| Elemento | Organización con los datos disponibles | Resultado o pendiente |
|---|---|---|
| Lista priorizada del producto | Coincidencias cercanas en Expo, recuperación del selector de fotos y prevención de duplicados; criterios y referencias en el backlog | La interacción física en teléfono sigue pendiente para coincidencias y fotografías. |
| Incremento: coincidencias | Validación de respuestas de reportes cercanos, commit `6949c4d`; pruebas CP-107/108 referidas en el backlog | Comprobaciones de lógica y web registradas; falta el recorrido físico. |
| Incremento: envío confiable | Pruebas de envíos concurrentes y aislamiento de cuentas, commits `ac7aad3` y `4eed0ca` | CP-120 registra 139 comprobaciones en Mongo temporal; falta probar desconexión y reintento en teléfono. |
| Seguimiento visual Kanban | Vista real en GitHub Projects del 11/11: 7 Pendiente, 10 Verificación y 5 Completado | Las tarjetas conservan criterios y referencias. Estos estados corresponden a la fecha de la captura. |
| Inspección y próximos ajustes | Revisar los resultados documentados y mantener visibles las verificaciones físicas y de infraestructura pendientes | No se registra una reunión de revisión o retrospectiva celebrada. |

## Forma de presentación

Presentar Scrum como referencia metodológica adaptada y el tablero como visualización posterior del trabajo. La relación entre actividades y resultados es una reconstrucción retrospectiva. La prueba física pendiente y otras limitaciones se conservan en el backlog y en `docs/TEST-MATRIX.md`.
