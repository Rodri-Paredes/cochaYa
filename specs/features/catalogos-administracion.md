# CP-159 — Administración de usuarios, categorías y cuadrillas

Solicitud del 10/12/2026: mejorar el aspecto y la experiencia de administración, especialmente crear cuadrillas, y usar un azul más sobrio y profesional en los botones de todo el software (preferencia final del usuario).

## Criterios de aceptación

- Usuarios, Categorías y Cuadrillas presentan listado, búsqueda, cantidad y una acción de creación reconocible. La creación/edición se abre bajo demanda en un panel lateral accesible, sin desplazar o mezclar el listado con un formulario permanente.
- Los formularios tienen etiquetas, orden de lectura y acciones de guardar/cancelar claras. Errores de guardado conservan los datos. Carga, vacío, búsqueda sin coincidencias y recuperación de error son distinguibles.
- Cuadrillas: nombre, búsqueda y selección de técnicos activos, cantidad de integrantes y jefe elegido únicamente entre seleccionados. Retirar al jefe lo elimina de la selección de jefe; no se puede guardar sin integrantes ni con técnicos inactivos. Se conservan los límites del servidor y su control de versión.
- Usuarios conserva búsqueda paginada, roles, contraseña inicial y edición. La cuenta administrativa actual no puede desactivarse ni perder su propio rol. Categorías conserva código estable y las protecciones sobre reportes existentes.
- Las acciones primarias de todas las rutas web y del tema compartido Expo usan azul tinta `#315f86`; secundarias neutras, destructivas rojas. Colores de categorías y estados del mapa conservan su significado independiente. La paleta de acciones se mantiene coherente en rutas públicas, acceso, ciudadano, técnico o administración, incluidos estados hover/foco.
- La interfaz funciona a 390 y 1366 px sin desbordamiento horizontal; el panel permite desplazarse y alcanzar guardar/cancelar, devuelve foco al cerrar y no permite doble envío.
- Verificar navegación, abrir/cancelar/editar, selección de integrantes/jefe, búsqueda/paginación, error y persistencia de formulario con API controlada; comprobar navegación real con la demo local. No modificar los catálogos persistentes para una inspección visual. Compilar web/Expo y registrar evidencia del alcance.


## CP-160 — Identidad elegida de la categoría

- Crear/editar permite elegir un icono de una biblioteca cerrada y un color de paleta, con vista previa del marcador. La categoría nueva no se guarda con una elección visual silenciosa: el formulario pide seleccionar icono. Las existentes tienen valores compatibles con su identidad anterior.
- API y modelo validan icono y color, rechazan nombres de iconos arbitrarios y colores fuera de paleta, y conservan versiones/permisos. Se usan SVG propios de la biblioteca, sin URL ni HTML aportado por usuarios.
- La selección persiste y se refleja en la lista administrativa, el formulario ciudadano, leyendas, marcadores y Expo. Un catálogo visual público expone solo código, nombre, icono, color y activo; no expone identificadores, responsables ni otros campos administrativos. Los reportes del mapa público conservan exactamente sus siete campos.
- Error o conflicto conserva nombre, código e identidad elegida. La vista previa muestra el diseño sin guardarlo. Los datos anteriores siguen funcionando sin migración destructiva.
- Verificar rechazo de metadatos inválidos, persistencia API, lectura pública mínima, edición y representación de categoría nueva en los clientes.
