# Carga de pantallas web

## Alcance (12/10/2026)
Separar las pantallas por ruta con importación diferida. Mantener las rutas, permisos y funcionalidades existentes. Esto mejora la distribución de archivos; no acredita tiempos de carga en redes reales.

Las operaciones que el usuario inicia y que guardan datos o esperan una confirmación del servidor muestran un modal de espera compartido. La carga inicial de una pantalla, consultas periódicas y búsquedas breves mantienen su indicador contextual.

## Criterios
- Landing, acceso y paneles se publican como fragmentos separados; no descargar todos los paneles al entrar en la landing.
- Mostrar un estado de carga accesible mientras llega una pantalla.
- Ante fallo de descarga o render, mostrar recuperación por recarga; nunca una pantalla vacía sin explicación.
- El servidor de desarrollo Vite debe resolver las importaciones ESM de las pantallas y módulos compartidos que se usan durante los recorridos web, incluidas administración y `/report`, igual que la compilación de producción; la comprobación en Firefox no debe registrar errores de carga de módulos. En `/report`, esperar la categoría y el cierre del modal inicial de carga antes de validar la pantalla lista.
- Mantener protección de rutas por rol antes de montar pantallas restringidas.
- En inicio de sesión, registro, envío de reportes, intervención técnica, administración de incidencias/catálogos, perfil y acciones de avisos se presenta un modal con texto que identifica la operación mientras está pendiente.
- El modal bloquea envíos repetidos y no se cierra por Escape o por tocar fuera. Al resolver la solicitud se cierra; el error o confirmación conserva su presentación propia y los formularios conservan datos cuando la solicitud falla.
- Si una operación de escritura excede el tiempo de espera, el mensaje no afirma que el servidor la rechazó: puede haberse aplicado y la persona debe actualizar/consultar el estado antes de repetirla. Las consultas con tiempo agotado indican que pueden reintentarse.
- No mostrar el modal en consultas de fondo/polling ni en cada cambio de filtro; esos estados siguen en contexto para no interrumpir la navegación.
- Compilación, recorrido administrativo de CP-40, acceso a login y landing, y recuperación ante un fragmento bloqueado verificados en navegador. Registrar tamaños, sin equipararlos a métricas de velocidad reales.

## Verificación

La carga por rutas quedó implementada y verificada el 12/10/2026: cinco comprobaciones de producción en Firefox (CP-42), CP-40 repetido con 17 comprobaciones y build aprobados. Entrada: 254.766 bytes; recursos compartidos y pantalla activa se descargan por separado. No hay medición de velocidad en red móvil.

El modal compartido para operaciones está implementado en acceso, registro, reporte, técnico, administración, catálogos, perfil y avisos. El 13/10 se verificó con una respuesta sintética demorada: modal visible y resistente a Escape; se cierra al concluir la operación. El recorrido de rutas/tema detectó una expectativa visual anticuada (barra lateral oscura) y se actualizó al tema blanco vigente. Ver CP-52 y CP-44 en `docs/TEST-MATRIX.md`. Falta comprobar en navegador real y dispositivo el envío del reporte y las acciones restantes.

El 16/10, Firefox 149 detectó que Vite no exponía exportaciones nombradas de un módulo CommonJS usado por las pantallas web, aunque la compilación de producción sí lo resolvía. El módulo web se migró a TypeScript/ESM y se repitió el recorrido de CP-40/CP-53: 31 comprobaciones, incluida la pantalla `/report` hasta cargar categoría y cerrar su modal inicial, sin excepciones JavaScript. Evidencia de capturas de escritorio/móvil y respuestas de API sintéticas: [CP-105](../../docs/evidencias/2026-10-16/backup-status-ui/admin-pagination.json). Build, typecheck y exportaciones Expo pasaron en [GitHub Actions](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38972936006); los recorridos de cada pantalla en servidor de piloto y teléfono siguen pendientes.
