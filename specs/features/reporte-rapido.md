# Reporte ciudadano breve

**Estado:** implementado y verificado en API; cliente móvil pendiente de repetir en iPhone

## Problema y resultado esperado

El usuario pudo guardar un reporte en iPhone 17, pero el formulario exige título y una descripción de al menos 20 caracteres. En un teléfono, esa combinación agrega escritura sin mejorar necesariamente la ubicación o la evidencia. El ciudadano debe poder reportar con una descripción corta y clara, foto, categoría y punto confirmado.

## Reglas

- El título es opcional. Si está vacío, la API genera uno legible con el nombre de la categoría, por ejemplo “Baches en Cochabamba”. Si se escribe, se guarda recortado y con máximo 120 caracteres.
- La descripción es obligatoria, con 10 a 1000 caracteres después de quitar espacios de los extremos.
- Categoría activa, foto válida y ubicación dentro de la cobertura siguen siendo obligatorias.
- Web y móvil explican estas reglas antes del envío; la API valida igual y no acepta título de tipo incorrecto.

## Criterios de aceptación

1. Con título vacío, descripción de 10 o más caracteres, categoría, foto y punto válido, la API guarda el reporte y devuelve el título generado.
2. Con una descripción de 9 caracteres, la API devuelve 400 y ambos clientes muestran una indicación comprensible.
3. Un título escrito se conserva recortado; uno de más de 120 caracteres o de otro tipo se rechaza.
4. La vista previa web representa el título generado cuando el campo está vacío.

**Verificación:** suite de integración de 90 comprobaciones, build web, typecheck móvil y exportación de bundles Android/iOS aprobados. La prueba física del formulario simplificado en iPhone está pendiente de repetir.
