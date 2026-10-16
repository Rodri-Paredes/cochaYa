# Lenguaje visual compartido de cochaYa! — web y Expo

## Dirección y alcance
La app Expo es la referencia visual para la web. Paleta compartida: azul #2563eb, azul marino #14213d, fondo #f4f7fc, superficie blanca, texto #152238, secundario #64748b, borde #e4eaf2 y turquesa #0d9488. Verde/ámbar/rojo conservan significado de estado. Tipografía del sistema y controles legibles con foco visible.

Se sustituye la navegación separada del técnico por un AppShell compartido con menús por rol. Todos los paneles, avisos, perfil, catálogos, indicadores, reportes y mapa usan el mismo marco. Landing, acceso y registro mantienen su estructura pública y comparten marca, paleta y controles. La navegación web usa superficies claras como Expo; en pantallas móviles conserva menú accesible y muestra título/rol con jerarquía breve.

```
Marca + rol | Título y explicación
Menú activo | Herramientas de la pantalla
Cuenta      | Superficies, formularios y resultados
```

Revisión de diseño: se conserva la identidad solicitada en lugar de crear otra propuesta. El cambio principal es estructural y reutilizable; se eliminan marcos visuales duplicados. Avisos tienen indicador leído/no leído y acciones claras; perfil separa identidad y seguridad. Las tablas, mapas y estados mantienen su función propia.

## Criterios
- Un único AppShell y navegación por rol para todas las rutas autenticadas; enlace activo, menú móvil, avisos, perfil y cerrar sesión consistentes.
- Colores, foco, inputs, selects, botones, encabezados y superficies gobernados por tema compartido. Mantener contrastes y color semántico de estados.
- La interfaz no usa emojis; los pictogramas web usan Lucide React con tamaño, trazo y color coherentes. Los marcadores Leaflet emplean SVG sobrio del mismo lenguaje visual.
- Avisos: cargar, leer, abrir caso y paginar con el nuevo diseño; perfil: guardar nombre y conservar el flujo de cambio de contraseña.
- Revisar todas las rutas de App.tsx a 1366 y 390 px, con datos sintéticos, sin desbordamiento horizontal; conservar Leaflet dentro de su tarjeta.
- Pruebas funcionales existentes del panel técnico y administrativo continúan pasando. Compilación y ESLint de archivos nuevos/cambiados.
- Expo y web mantienen una paleta, marca, radio de superficies e iconografía coherentes; cada cliente conserva controles adaptados a su plataforma.
- Auditar las fuentes de `project/src` y `mobile` para evitar emojis visibles; mantener etiquetas y marca sin adornos emoji.
- El formulario web de reportes sigue la jerarquía móvil de Expo: introducción breve, pasos apilados y tarjetas de lectura clara en una sola columna, también en escritorio; mantiene mapa, campos, fotos, vista previa y validaciones.
- El panel ciudadano prioriza una bienvenida clara, una acción principal, tres indicadores útiles y una lista breve de reportes recientes; evita una cuadrícula de todas las etiquetas de estado como resumen principal.
- En móvil web y Expo, las categorías de “Nuevo reporte” se presentan como carrusel horizontal con desplazamiento táctil y selección accesible; la web muestra una tarjeta siguiente como señal y en escritorio conserva la cuadrícula.
- Landing, inicio de sesión, registro y rutas autenticadas consumen una sola paleta de tokens: azul `#2563eb`, marino `#14213d`, fondo `#f4f7fc`, blanco, texto `#152238`, secundario `#64748b` y borde `#e4eaf2`; colores de éxito, advertencia y error se reservan para estados.
- Inicio de sesión y registro comparten marca, tipografía, controles, foco y superficies con la landing, se adaptan a 1366 y 390 px sin desbordarse, y mantienen sus enlaces, validaciones, accesos de demostración, visibilidad de contraseña y operación de autenticación.
- Las pantallas públicas no usan fondos con degradados decorativos, sombras pesadas ni copias de plataforma incorrectas; el acceso de demostración se identifica con claridad y conserva su comportamiento.

## Verificación — 12/10/2026

CP-44: 17 combinaciones de ruta y rol a 1366/390 px (34 capturas), lectura de aviso y actualización de perfil: 20 comprobaciones aprobadas con API simulada. Se verificó la altura útil del mapa ciudadano y el tema en la página Avisos abierta de la demo real, sin modificar avisos reales. Compilación aprobada y ESLint sin incidencias en los componentes estructurales y páginas reescritas. La paleta Expo sirve de referencia para esta unificación.
La regresión CP-40 (17 comprobaciones) y CP-43 (16) también aprobó después de unificar AppShell.

## Acceso y paleta única — 13/10/2026

Landing, acceso, registro y vistas web consumen las mismas variables globales definidas en `project/src/index.css`; Expo ya comparte esos valores en `mobile/ui.tsx`. Login conserva los perfiles demo y el botón para mostrar/ocultar contraseña. El registro conserva campos obligatorios y mínimo de contraseña. Las pantallas públicas usan fondos y controles claros, contenido breve y foco visible; los colores de estados mantienen su semántica.

CP-55: build web y lint completos aprobados (cero errores, diez advertencias). Incluida en la repetición CP-44: Firefox comprobó login y registro en 1366/390 px, tres perfiles demo, selección accesible, visibilidad de contraseña, validación mínima y navegación; sin desbordamiento ni errores JavaScript. No se envió una nueva cuenta a datos productivos ni se validó un teléfono.
