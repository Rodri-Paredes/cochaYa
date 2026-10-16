# Decisión 0002: comprobar el resultado de un envío incierto

**Fecha:** 16/10/2026  
**Estado:** aceptada

## Contexto

Una desconexión o tiempo agotado puede ocurrir después de que la API haya guardado un reporte y antes de que el cliente reciba la confirmación. La clave idempotente ya permite reintentar sin duplicar, pero el ciudadano no podía comprobar ese resultado desde el formulario y se arriesgaba a perder el contexto al navegar.

## Decisión

Web y Expo ofrecen una comprobación dentro del mismo formulario, usando la clave de operación que originó el envío. La API permite esta consulta solo a una sesión de ciudadano y busca el par `reportedBy + operationKey`. Devuelve únicamente identificador interno, título, estado y fecha; no incluye imágenes, historial ni la clave. Una clave no encontrada o perteneciente a otra cuenta responde con el mismo 404.

La falta de coincidencia no rota la clave ni borra el formulario. El ciudadano puede volver a comprobar más tarde o repetir el mismo envío; el índice único existente mantiene la idempotencia. Solo una respuesta válida con `_id` o un recibo mínimo válido permite confirmar y cerrar el flujo.

## Consecuencias

- La interfaz puede recuperar la confirmación sin navegar fuera del formulario ni exponer información de otras cuentas.
- La consulta distingue “aún no encontrado” de “confirmado”; no afirma que una solicitud no se guardó solo porque la respuesta original se perdió.
- El usuario debe comprobar este comportamiento frente a un timeout real en iPhone y Android; las pruebas actuales son sintéticas/locales.
