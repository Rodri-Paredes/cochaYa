# Identidad visual de categorías — 10/12/2026

La categoría guarda `icon` y `color`. La biblioteca cerrada de 12 iconos y paleta de 10 colores permite representar la identidad en SVG, Leaflet y React Native con el mismo significado. El formulario nuevo pide elección de icono; los clientes anteriores pueden omitir ambos campos y reciben defaults por código. Nombres arbitrarios de icono y colores fuera de paleta se rechazan en rutas y modelo. No se reciben archivos ni HTML de iconos.

Para que un visitante lea la identidad elegida sin acceder a administración, se añade `GET /api/catalogs/visuals` sin autenticación con una lista explícita: código, nombre, icono, color y activo. Incluye identidades de categorías inactivas para mantener el aspecto de reportes anteriores; la portada filtra las activas. No publica `_id`, responsables, versiones o fechas. El contrato de incidencias públicas conserva sus siete campos.

Los clientes validan también la biblioteca/paleta antes de construir SVG. El catálogo se mantiene en memoria y notifica a marcadores y etiquetas al actualizarse. Si no se puede cargar, las identidades conocidas y el fallback determinista permiten seguir leyendo el mapa. Los estados mantienen su propia insignia.

Validación: integración API 161/161 en MongoDB aislado, biblioteca/paleta compartidas verificadas y pruebas UI controladas de guardado, recarga y representación en mapa/formulario.
