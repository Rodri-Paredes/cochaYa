# Producto y alcance

**Nombre visible:** cochaYa!
**Propósito:** registrar y atender incidencias de mantenimiento de espacios públicos en Cochabamba como proyecto académico de demostración. No representa un canal oficial del gobierno municipal.

## Personas y recorridos

| Rol | Necesidad | Recorrido principal |
|---|---|---|
| Ciudadano | Reportar y consultar sus casos | Cuenta → foto y ubicación → reporte → avisos e historial |
| Técnico | Atender trabajo asignado | Tarea → avance → nota y evidencia → finalización técnica |
| Administrador | Coordinar y verificar | Revisión → prioridad/asignación → validación de cierre → indicadores |

## Reglas del producto

- La landing pública muestra únicamente incidencias sintéticas `[DEMO]` y comunica que el sistema es académico.
- Cada cuenta consulta solamente los reportes que su rol autoriza. El historial se mantiene visible bajo “Seguimiento” o “Historial”.
- El registro de una incidencia requiere categoría activa, descripción, foto y punto dentro del área operativa de Cochabamba. La API aplica la misma validación que los clientes.
- Las fotografías privadas y los datos de autor no salen en el mapa público.
- Las decisiones administrativas y los avances requieren las notas/evidencias que valida la API; no se inventan estados de atención.

## Fuera del alcance actual

Operación municipal oficial, límite catastral oficial, notificaciones push reales en Expo Go y afirmaciones de rendimiento en infraestructura de producción. Para pendientes y prioridad, consulta [backlog.md](backlog.md).
