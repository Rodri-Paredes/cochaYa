# Mapa de incidencias de Cochabamba

**Estado:** implementado y verificado en API/web; usuario confirmó cuatro marcadores y límite de zoom en iPhone 17 el 9 de octubre de 2026. El resto del recorrido móvil sigue pendiente.

## Comportamiento

La landing web y móvil muestra cuatro reportes sintéticos `[DEMO]` con estado y categoría. Tras iniciar sesión, cada rol ve en el mapa solamente los casos autorizados. El usuario puede acercar, tocar marcadores y elegir un punto dentro de la zona para un reporte. El mapa limita arrastre y alejamiento a la cobertura urbana de la demostración. GPS, selección manual y API rechazan nuevas coordenadas fuera de ella con un mensaje claro.

La cobertura rectangular operativa es latitud **-17.46 a -17.33** y longitud **-66.23 a -66.09**. Sirve para delimitar la demo y **no** representa la frontera oficial del municipio. Si el proyecto requiere un límite oficial, se debe obtener y validar una geometría administrativa autorizada antes de reemplazar este criterio.

## Criterios de aceptación

1. Sin sesión, el mapa muestra cuatro casos `[DEMO]` y ningún autor, foto ni historial privado en la respuesta pública.
2. En web a 1366 y 390 px, el mapa tiene marcadores, atribución OpenStreetMap, zoom mínimo activo y no causa desborde horizontal.
3. En iPhone 17 con Expo Go, aparecen cuatro marcadores y el zoom se detiene en el límite. Confirmado por el usuario.
4. Crear reporte o buscar coincidencias con latitud -17.50 devuelve HTTP 400. Un punto del centro de Cochabamba se acepta.
5. Los mapas de landing, panel, administración, indicadores y selector usan la misma cobertura; los marcadores fuera del área no se dibujan.

**Evidencia:** [matriz CP-37 y CP-38](../../docs/TEST-MATRIX.md), capturas en `docs/evidencias/2026-10-09/`, suite de integración de 86 comprobaciones.
