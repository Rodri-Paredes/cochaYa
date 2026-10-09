# Reporte ciudadano breve

**Estado:** implementado y verificado en API; cliente móvil pendiente de repetir en iPhone

## Problema y resultado esperado

El usuario pudo guardar un reporte en iPhone 17, pero el formulario exigía una descripción de al menos 20 caracteres. Pidió que título y descripción sean obligatorios con un mínimo de 10 caracteres cada uno. El ciudadano debe poder reportar con textos breves y claros, foto, categoría y punto confirmado.

## Reglas

- El título es obligatorio, con 10 a 120 caracteres después de quitar espacios de los extremos. Se guarda recortado.
- La descripción es obligatoria, con 10 a 1000 caracteres después de quitar espacios de los extremos.
- Categoría activa, foto válida y ubicación dentro de la cobertura siguen siendo obligatorias.
- Web y móvil explican estas reglas antes del envío; la API valida igual y no acepta título de tipo incorrecto.

## Criterios de aceptación

1. Con título y descripción de 10 o más caracteres, categoría, foto y punto válido, la API guarda el reporte y devuelve el título recortado.
2. Con título o descripción de 9 caracteres, la API devuelve 400 y ambos clientes muestran una indicación comprensible.
3. Un título vacío, de más de 120 caracteres o de otro tipo se rechaza.
4. La vista previa web muestra el texto escrito o el marcador de título pendiente; nunca inventa uno.

**Verificación:** suite de integración de 93 comprobaciones, build web, typecheck móvil y exportación de bundles Android/iOS aprobados. La prueba física del formulario ajustado en iPhone está pendiente de repetir.
