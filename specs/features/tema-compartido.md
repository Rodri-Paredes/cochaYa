# Lenguaje visual compartido de cochaYa! — web y Expo

## Rediseño visual de la web — CP-157 (03/12/2026)

La auditoría anterior comprobó funcionamiento y adaptación, pero la interfaz sigue pareciendo una colección de tarjetas genéricas. El producto debe leerse como una mesa de trabajo para incidencias urbanas: datos fáciles de comparar, acciones inequívocas y una identidad reconocible tanto para ciudadanos como para personal técnico y administrativo.

Dirección: tipografía Fira Sans empaquetada para que no dependa del equipo; base azul tinta `#102638`, superficie papel `#ffffff`, fondo `#f2f5f7`, azul de acción `#1b5ed7` y acentos semánticos de estado. El menú lateral es oscuro y compacto; las pantallas usan un encabezado fuerte, líneas de separación y radios moderados, sin sombras repetidas. En Indicadores, los cuatro datos principales forman una sola franja, y filtros, categorías, mapa y registros tienen jerarquías distintas. Las vistas públicas conservan su contenido, pero elevan el tamaño mínimo de texto y botones.

### Criterios verificables
- Ciudadano, técnico y administrador comparten navegación, tipografía, contraste, tamaño de controles y cabeceras consistentes a 1366 y 390 px.
- La vista Indicadores muestra filtros legibles, resumen numérico comparable, gráfico por categoría, mapa de calor y tabla diaria sin apilar cuatro tarjetas idénticas ni desbordarse; conserva exportación CSV, selección de día e informe PDF.
- Listas, formularios y paneles conservan sus flujos y estados, con espacio y bordes que distinguen selección, información y acción. La landing, acceso y registro mantienen una escala legible en móvil.
- Se repiten auditoría de rutas y regresión funcional en Firefox, typecheck, lint dirigido y build. Los resultados visuales de la web no se atribuyen a Expo nativo.
- La pestaña y los metadatos muestran cochaYa! en español, sin favicon, fuente ni imagen social heredados del proyecto inicial.

## Revisión integral de experiencia — CP-156 (02/12/2026)

El recorrido de presentación debe ser coherente en las páginas públicas y en las vistas de ciudadano, técnico y administrador. Se revisarán las rutas reales con datos de demostración a 1366 y 390 px, incluyendo navegación, acceso, registro, paneles, formulario, listados, avisos, perfil, catálogos, indicadores e informe. Se priorizan defectos observables sobre cambios cosméticos: controles legibles y accionables, orientación al navegar, estados de carga y error, y contenido sin cortes.

### Criterios de aceptación
- Las rutas públicas y autenticadas principales cargan sin errores de JavaScript ni desbordamiento horizontal a 1366 y 390 px.
- El menú móvil muestra el destino activo, se cierra tras elegir una ruta y permite desplazarse hasta las opciones finales en una pantalla corta; los controles tienen foco visible.
- Los listados, filtros, formularios, mapas, indicadores y acciones primarias mantienen su propósito y son legibles y operables en ambos anchos.
- Las acciones que cambian datos conservan validación y mensajes claros; la auditoría automatizada usa navegación de solo lectura contra la demo persistente.
- En móvil, administración muestra primero los casos y lleva al detalle del seleccionado al tocarlo; la información de respaldo sigue accesible sin ocupar la primera pantalla. El técnico ve el texto de «Ver mapa» y «Actualizar» y los filtros sin cifras vacías. El formulario ciudadano usa el mismo nombre de acción en menú y título y muestra pistas acordes con la categoría.
- Una captura responsive web no se presenta como verificación de la aplicación Expo; cualquier flujo nativo queda identificado aparte hasta ejecutarlo allí.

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
- En el login móvil, al abrir el teclado el campo enfocado permanece visible; la página puede desplazarse hasta el botón Ingresar sin cerrar el teclado. El diseño usa `VisualViewport` con fallback a `dvh`/`100vh`, no bloquea el alto del documento y al cerrar el teclado recupera el layout sin dejar huecos ni saltos. La prueba cubre teclado simulado a 390×844 y 360×740, orientación/viewport reducido, foco en correo/contraseña, scroll hasta Ingresar y cierre del teclado.
- En Expo, inicio de sesión y registro deben mantener el campo activo visible por encima del teclado en iOS y Android, permitir desplazarse al botón sin cerrar el teclado y recuperar la posición al cerrarlo. Verificarlo en un Android real o emulado con teclado abierto; no se cuenta la web responsive como prueba nativa.
- Las pantallas públicas no usan fondos con degradados decorativos, sombras pesadas ni copias de plataforma incorrectas; el acceso de demostración se identifica con claridad y conserva su comportamiento.

## Verificación — 12/10/2026

CP-44: 17 combinaciones de ruta y rol a 1366/390 px (34 capturas), lectura de aviso y actualización de perfil: 20 comprobaciones aprobadas con API simulada. Se verificó la altura útil del mapa ciudadano y el tema en la página Avisos abierta de la demo real, sin modificar avisos reales. Compilación aprobada y ESLint sin incidencias en los componentes estructurales y páginas reescritas. La paleta Expo sirve de referencia para esta unificación.
La regresión CP-40 (17 comprobaciones) y CP-43 (16) también aprobó después de unificar AppShell.

## Acceso y paleta única — 13/10/2026

Landing, acceso, registro y vistas web consumen las mismas variables globales definidas en `project/src/index.css`; Expo ya comparte esos valores en `mobile/ui.tsx`. Login conserva los perfiles demo y el botón para mostrar/ocultar contraseña. El registro conserva campos obligatorios y mínimo de contraseña. Las pantallas públicas usan fondos y controles claros, contenido breve y foco visible; los colores de estados mantienen su semántica.

CP-55: build web y lint completos aprobados (cero errores, diez advertencias). Incluida en la repetición CP-44: Firefox comprobó login y registro en 1366/390 px, tres perfiles demo, selección accesible, visibilidad de contraseña, validación mínima y navegación; sin desbordamiento ni errores JavaScript. No se envió una nueva cuenta a datos productivos ni se validó un teléfono.

## Teclado virtual en el login móvil — CP-123 (17/10/2026)

El login escucha cambios de foco, `VisualViewport.resize/scroll`, ventana y orientación. En móvil el input mantiene tamaño de 16 px para evitar zoom automático de Safari; el campo enfocado se desplaza al área visible, el formulario admite scroll hasta el botón y el texto secundario se contrae con transición respetando `prefers-reduced-motion`. Al cerrar teclado, se restaura su altura con CSS `dvh`/`100vh`, safe areas y retorno animado del contenido. La URL de API por defecto se comparte con el origen web y Vite hace el proxy LAN.

Firefox con viewport reducido como teclado simuló 390×844 y 360×740; probó ambos campos, visibilidad del botón y recuperación: **14/14**, sin errores JavaScript. El helper pasó 3/3; typecheck, ESLint dirigido y build web aprobaron. No es prueba de Safari o Chrome físicos. Ver [CP-123](../../docs/TEST-MATRIX.md) y [evidencia](../../docs/evidencias/2026-10-17/auth/login-viewport.json).


## CP-159 — Azul tinta para acciones (10/12/2026)

La nueva preferencia del usuario reemplaza la paleta anterior para controles: principal azul tinta `#315f86`, hover `#254b6b`, superficies claras y controles secundarios neutros. Tokens compartidos y controles personalizados deben coincidir en web y Expo. Esta decisión no reasigna los colores de categorías ni los estados del mapa. Ver `catalogos-administracion.md` para criterios y evidencia.


## CP-161 — Marca de acceso y experiencia de entrada (10/12/2026)

El usuario detectó un logo verde en Iniciar sesión/Crear cuenta y rechazó la portada CP-160. Se corrige el origen: una regla antigua aplicaba fondo verde directamente al SVG y tapaba el fondo azul del contenedor. La marca usa un único componente compartido en superficies públicas; el SVG es transparente y hereda el color.

- En `/`, `/login`, `/register` y `/mapa`, verificar el color calculado del contenedor y del SVG; icono blanco sobre azul tinta sin fondo verde interior.
- Inicio de sesión comienza sin identidad de demostración preseleccionada; las cuentas de prueba están separadas y son accesibles bajo demanda. Autocompletado personal, visibilidad de contraseña, estado de envío y errores siguen funcionando.
- Registro permite mostrar contraseña, explica el mínimo y facilita ver si ya se cumple; mensajes y errores accesibles. Doble envío bloqueado y datos conservados ante error.
- Mantener los perfiles de demostración, el menú público y los destinos por rol. Verificar uso en 390/1366 px, teclado, autofill, errores, registro y acceso con API controlada, y tres perfiles reales de la demo.
