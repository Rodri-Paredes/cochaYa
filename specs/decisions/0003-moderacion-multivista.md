# Decisión 0003: moderar imágenes en varias vistas locales

**Fecha:** 16/10/2026  
**Estado:** aceptada

## Contexto

El usuario reportó que una imagen de desnudez pasó el filtro. La moderación anterior clasificaba una sola versión de 224 × 224 píxeles de la foto completa, por lo que detalles localizados podían quedar demasiado pequeños o diluidos. Las pruebas existentes cubrían umbrales con predicciones sintéticas; no demostraban precisión visual.

## Decisión

Antes de guardar una foto, la API normaliza localmente un lienzo cuadrado y clasifica seis vistas con el mismo modelo NSFWJS: una vista general, cuatro cuadrantes y un recorte central. Para cada clase conserva la mayor puntuación observada entre las vistas y aplica los umbrales acordados. Si cualquier vista no se puede preparar o clasificar, se rechaza la operación antes de escribir archivos o modificar el reporte.

La foto no se envía a proveedores externos y no se guarda una copia adicional para la moderación. No se inspeccionará ni conservará la foto privada que motivó el reporte. Los falsos positivos y negativos no se consideran resueltos hasta evaluar un conjunto de imágenes autorizado.

## Consecuencias

- Se amplía la cobertura frente a desnudez o material sexual que ocupa solo una parte de la imagen.
- Cinco inferencias adicionales por foto elevan el costo de clasificación; se debe medir el tiempo del flujo antes del piloto y vigilar el tiempo de respuesta de reportes con varias fotos.
- La prueba automatizada puede verificar preparación de vistas, agregación y rechazo antes de persistir, pero no acredita la precisión real del modelo.
- Si los falsos positivos afectan fotografías legítimas de la vía pública, se deben revisar umbrales con un conjunto autorizado, no desactivar la moderación.

## Referencias técnicas

- [NSFWJS: categorías, API de clasificación y límites del modelo](https://github.com/infinitered/nsfwjs)
- [Sharp: ajuste de imágenes con `fit: contain`](https://sharp.pixelplumbing.com/api-resize/)
