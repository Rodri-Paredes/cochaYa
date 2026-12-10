# Inicio público de cochaYa! — explorador web y Expo

## Alcance

Presentar cochaYa! como proyecto académico para reportar y consultar problemas del espacio público en Cochabamba. La portada web explica el servicio y muestra datos de demostración; `/mapa` ofrece el explorador público. Expo conserva su portada adaptada a móvil. No aparentar que el servicio pertenece al municipio.

## Criterios verificables

- La marca y enlaces de acceso/registro son claros en escritorio y móvil; los enlaces de navegación llevan a secciones reales.
- La primera pantalla comunica en lenguaje directo qué puede hacer una persona y ofrece una acción primaria para iniciar un reporte y otra para explorar el mapa.
- Los enlaces “Mapa” y “Explorar el mapa” abren la ruta pública `/mapa` con el mapa en una vista amplia e interactiva, disponible sin sesión; “Volver a portada” regresa a `/`.
- La ruta `/mapa` mantiene datos públicos sintéticos, popups, atribución y límites de cobertura; en 1366 y 390 px muestra un mapa utilizable sin desbordamiento y permite regresar claramente a la landing.
- El mapa Leaflet público sigue mostrando solo los datos sintéticos permitidos y respetando la cobertura urbana/zoom existentes. Un fallo del mapa conserva una indicación legible.
- La página no muestra métricas, conteos por categoría, integración municipal ni promesas temporales que no provengan de datos verificados.
- Secciones breves explican categorías actuales y el flujo real de reportar, consultar el avance y ver su cierre. Evitar repetición de tarjetas uniformes y decoración ajena al producto.
- La portada de Expo usa el mismo titular y explicación principal que la web, presenta las seis categorías y los tres pasos reales, y ofrece entrar, crear cuenta y empezar un reporte.
- Las funciones privadas (lista, creación y seguimiento personal) aparecen después de autenticarse; la portada pública solo consulta los datos sintéticos permitidos.
- Mantener el aviso de proyecto académico/no oficial y la terminología acordada; sin emojis.
- Revisar en Firefox a 1366 y 390 px: navegación, CTA, mapa, secciones, teclado/foco y ausencia de desbordamiento horizontal o errores JavaScript.
- Compilar la web y registrar capturas/resultados. Esto no sustituye una valoración de usuarios ni revisión móvil física.

## Dirección visual

Inicio de servicio ciudadano, no página promocional: azul profundo `#14213d`, azul cochaYa! `#2563eb`, fondo frío `#f4f7fc`, superficie blanca y ámbar reservado para estados. Usar tipografía de sistema ya compartida con la aplicación. El mapa público de Cochabamba es la pieza principal; el texto de entrada y las acciones ocupan un área corta y directa. Categorías y pasos aparecen debajo en formatos compactos. Evitar titulares gigantes, cifras decorativas, CTA repetidos, degradados y cuadrículas genéricas de tarjetas.

## Criterios de inicio de servicio

- En la primera vista se entienden el propósito, el acceso a “Reportar un problema” y “Explorar el mapa”, y que el mapa contiene datos de demostración; el mapa ocupa el protagonismo visual.
- La navegación mantiene marca, mapa, categorías, acceso y registro, pero en móvil se adapta sin apretar ni ocultar acciones esenciales.
- Las seis categorías se leen como un índice compacto y los tres pasos como una secuencia breve; no duplican botones de registro ni ocupan bloques promocionales independientes.
- En 1366×900 y 390×844 no hay desbordamiento horizontal, mapa recortado ni contenido esencial oculto; se mantiene foco visible, enlaces funcionales, atribución de OpenStreetMap, límites de cobertura, aviso académico y datos públicos sintéticos.
- La vista no inventa actividad, conteos ni afiliación municipal. Comprobar web en escritorio y móvil, navegación a `/mapa`, CTA de reporte, carga/error del mapa y consola sin excepciones.

## Dirección visual — CP-128

La portada debe sentirse como una consola cívica lista para usar, no como una plantilla promocional: encabezado de servicio sobrio; una única superficie amplia con panel azul noche para ubicación, explicación y acciones junto a un mapa dominante; textura cartográfica tenue solo en ese panel; y categorías/flujo como referencias secundarias. El mapa debe ocupar más espacio que el panel de texto. Evitar grandes bloques de marketing, adornos repetidos, números de demostración y botones duplicados. En móvil, apilar primero el panel de acciones y luego el mapa, con botones cómodos y sin comprimir el encabezado.

## Inicio como explorador de reportes — CP-130

La solicitud del usuario cambia el alcance de la portada web: `/` debe abrir una pantalla funcional del servicio, no una landing ni una portada promocional. El mapa público y una lista de resultados se muestran juntos; búsqueda, filtro por categoría y filtro por estado actúan sobre el mismo conjunto de datos sintéticos. Elegir una fila enfoca su marcador, y elegir un marcador identifica su fila. El encabezado ofrece acceso y registro de reportes mediante autenticación. No se muestran listas privadas, autor, descripción, fotografías, historial ni datos fuera de los siete campos que ya expone `/incidents/public-map`.

- `/` presenta el explorador público directamente; `/mapa` lleva a la misma experiencia.
- Búsqueda por título/categoría, filtros por categoría y estado, botón de limpiar filtros y contador derivado de resultados cargados funcionan sobre la respuesta vigente.
- Cada resultado presenta título, categoría y estado. Seleccionarlo resalta la fila y centra el mapa en su punto; seleccionar el marcador resalta el resultado y abre su popup.
- Carga, error con reintento y lista vacía tienen estados comprensibles. Si falla la API, no se finge que no existen reportes.
- El mapa conserva solo datos sintéticos permitidos, atribución de OpenStreetMap y el rectángulo de cobertura de demostración existente; el aviso indica que no es un límite municipal oficial.
- En escritorio el mapa y los resultados comparten la pantalla de trabajo. En móvil, filtros utilizables y mapa aparecen antes de la lista; la página no produce overflow horizontal.
- No hay secciones de marketing, guía de pasos o mosaico de categorías en el inicio. Se conserva el aviso de proyecto académico/no oficial, la marca cochaYa! y la terminología acordada, sin emojis.
- Verificar build, tipos, lint dirigido, API pública y navegación de `/` y `/mapa`; revisar 1366×900 y 390×844 y registrar qué inspección visual se completó.

La primera implementación colocó el explorador también en `/`; esa decisión de portada fue reemplazada por CP-131 tras la preferencia del usuario. El explorador detallado continúa en `/mapa` y conserva íntegros estos criterios. No cambia la portada móvil Expo ni el contrato del endpoint.

## Portada de servicio con consulta de reportes — CP-131

El usuario quiere conservar la información útil de la portada (propósito, seis categorías y tres pasos) y volver más visible la consulta de reportes. La ruta `/` presenta una portada de servicio con acceso directo a las tareas, una vista previa real de mapa y reportes sintéticos, y un enlace “Ver reportes” que abre el explorador completo `/mapa`. No se reemplaza el contenido por una pantalla de filtros vacía ni se añaden cifras inventadas.

- Se conservan la explicación de cochaYa!, las seis categorías (baches/calzada, alumbrado, áreas verdes, basura/limpieza, agua e infraestructura) y los tres pasos reales para enviar y consultar un reporte.
- En la primera sección hay acciones claras para “Registrar un reporte” y “Ver reportes”; esta última abre `/mapa`, donde búsqueda, filtros y mapa interactúan. Para una persona sin sesión, registrar conduce al acceso; con sesión ciudadana conduce al formulario.
- La vista previa de inicio combina el mapa de demostración y una lista corta de reportes provenientes del endpoint público. Selecciona solo los campos autorizados; cada fila muestra título, categoría y estado. Carga, error/reintento y lista vacía son comprensibles.
- La navegación superior lleva a reportes, categorías y pasos; enlaces internos aterrizan en secciones existentes. Login, registro y acceso ciudadano mantienen sus rutas.
- La composición se siente como la entrada de un servicio cívico local: mapa y reportes reales de demostración son la pieza distintiva; texto breve y categorías/pasos ayudan a orientarse. Evitar la plantilla de tarjetas repetidas, métricas inventadas y texto promocional sin función.
- En escritorio la explicación y el panel mapa/lista comparten la primera sección; en móvil se apilan sin cortar controles, y categorías/pasos conservan legibilidad y navegación.
- Mantener marca cochaYa!, aviso académico/no oficial, cobertura rectangular demostrativa, terminología permitida y datos sintéticos; sin emojis ni datos privados.
- `/mapa` conserva el explorador público CP-130. Este criterio restablece para `/` el contenido informativo de CP-127/128/129 y reemplaza solo la decisión de CP-130 de poner el explorador completo como raíz.
- Verificar tipos, lint, pruebas de parseo/filtros, build, rutas y API; revisar la composición a 1366×900 y 390×844 y registrar si la inspección visual fue posible.

## Portada informativa y guía práctica — CP-132

El usuario indicó que la versión actual se siente genérica y muestra muy poca información. Reemplazar la composición de etiquetas compactas y el bloque promocional por información de uso del producto, con lenguaje concreto para Cochabamba. Conservar marca, rutas, datos y acciones de CP-131/130.

- El encabezado y el primer bloque dicen claramente qué permite hacer cochaYa!: registrar problemas de espacios públicos en Cochabamba y consultar sus estados; evitar slogans, frases de relleno, etiquetas decorativas y titulares con una sola palabra resaltada.
- La vista de reportes explica de forma visible que el mapa y los ejemplos son datos sintéticos académicos. Lista los reportes recibidos del endpoint público con título, categoría y estado, sin datos personales o campos privados; el mapa usa los mismos puntos y permite abrir los popups.
- La sección de categorías conserva las seis categorías del catálogo y da un ejemplo concreto del tipo de problema que entra en cada una.
- Una sección “Antes de enviar” informa las reglas actuales del formulario: título obligatorio de 10–120 caracteres; descripción de 10–1000; de 1 a 3 fotos PNG/JPEG/WebP de hasta 5 MB cada una; ubicación confirmada dentro del área urbana de demostración.
- Una guía “Qué significa cada estado” explica solo las transiciones vigentes: Recibido, En proceso, Finalizado por técnico y Cierre validado; también indica que un rechazo o duplicado lleva su motivo/referencia en el Historial personal. No promete plazos de atención.
- «En proceso» indica que el técnico inició la atención; una asignación por sí sola conserva el estado «Recibido». El contador accesible del explorador distingue un resultado de varios.
- La composición utiliza jerarquía de página informativa de servicio, con secciones detalladas y legibles; no presenta una cuadrícula repetitiva de tarjetas iguales, copy promocional automático ni una franja gigante con números decorativos. Las acciones “Registrar un reporte” y “Ver reportes” conservan sus destinos actuales.
- En escritorio 1366×900 y móvil 390×844 se puede leer la información sin overflow; el orden móvil mantiene primero el propósito y las acciones, luego la consulta pública, y permite llegar a categorías, requisitos y estados mediante scroll.
- Mantener azul marino/azul de marca, iconografía Lucide sin emojis, foco accesible, cobertura urbana rectangular demostrativa y aviso académico/no oficial.
- Verificar reglas del copy contra `reporte-rapido.md` y el flujo de estados, luego tipos, lint, build, pruebas de datos públicos, rutas/API y revisión visual; registrar cualquier verificación manual pendiente.

CP-132 sustituye el tono y la presentación de CP-131, sin quitarle el mapa, el feed, las categorías ni las acciones; incorpora detalle práctico para que la portada sirva también como guía de uso.

## Legibilidad de categorías y flujo — CP-129

- Las categorías deben leerse como una sección principal y no como texto auxiliar: encabezado de al menos 24 px en escritorio, nombres de categoría de al menos 13 px en escritorio y 12 px en móvil, con iconos visibles.
- Los tres pasos deben tener contraste propio, títulos de al menos 14 px en escritorio y 12 px en móvil, descripciones legibles y separadores que comuniquen su orden.
- El pie debe conservar tamaño de lectura y contraste suficientes; ninguna sección se reduce para caber en una sola captura.

Typecheck, ESLint dirigido, build y respuesta HTTP de la portada/módulo actualizado aprobaron. La API pública sigue respondiendo. Falta inspeccionar visualmente la composición y el overflow a 1366×900 y 390×844.

## Verificación — 13/10/2026

CP-54: ocho comprobaciones aprobadas con Firefox 149, cuatro marcadores sintéticos y vistas de 1366/390 px; enlaces, contenido, categorías, pasos, foco, error recuperable, overflow y consola verificados. `npm run build --prefix project` y ESLint dirigido a `LandingPage.tsx`/`PublicDemoMap.tsx` aprobados. Capturas en `docs/evidencias/2026-10-13/CP-54-landing-escritorio.png` y `CP-54-landing-movil.png`. Las teselas dependen de OSM/conectividad; no reemplaza revisión de usabilidad ni prueba física.

## Extensión de contenido móvil — 13/10/2026

Expo adopta el titular y explicación de la web, seis categorías, los tres pasos y la declaración de proyecto académico. Mantiene el mapa Leaflet nativo y sus acciones adaptadas a móvil. Las listas y acciones privadas de reportes siguen detrás del acceso autenticado.

CP-58: typecheck y exportación de Android/iOS aprobados; el bundle servido por Metro se inspeccionó y contiene el nuevo titular, categorías y pasos, sin la frase anterior. El endpoint de Metro y la API responden por LAN. La inspección visual y el flujo tras iniciar sesión aún requieren confirmación en el iPhone.

## Comprobación del entorno activo — 16/10/2026 (CP-109)

La portada web respondió HTTP 200 tanto por loopback como por la IP LAN actual `192.168.0.38`; Firefox integrado mostró cuatro marcadores sintéticos y cero errores JavaScript. La API pública devolvió HTTP 200 y exactamente cuatro elementos con los siete campos permitidos, sin datos inesperados y dentro de la cobertura configurada. Metro respondió HTTP 200, ejecuta SDK 57 y su proceso apunta a la API LAN actual. [Resultado](../../docs/evidencias/2026-10-16/runtime/landing-lan.json). Esto confirma que la demo está disponible desde el equipo y lista para conectar; no confirma una conexión desde un teléfono ni la finalización de flujos físicos.

## Navegación de “Explorar el mapa” — 18/10/2026 (CP-126)

“Mapa” y “Explorar el mapa” abren `/mapa`, ruta pública con mapa amplio; seleccionar un punto muestra su popup y “Volver a portada” regresa a `/`. Firefox/API sintética comprobó navegación, cuatro puntos, popups y responsive de escritorio/móvil. Incluye la regresión completa de 58 comprobaciones, cero errores JS, build y typecheck. [Resultado](../../docs/evidencias/2026-10-18T224747759Z/tema/resultado.json); [capturas](../../docs/evidencias/2026-10-18T224747759Z/tema/).

## Inicio de servicio ciudadano — 19/10/2026 (CP-127)

La portada web prioriza el mapa público y presenta el acceso a reportes con texto operativo. El aviso académico queda en una franja compacta, las categorías forman un índice y los pasos una secuencia breve; se retira el bloque promocional repetido y el contador del mapa que podía mostrar cero durante la carga. Se conservan navegación, rutas, contenido funcional, atribución y datos sintéticos.

Typecheck, ESLint dirigido y build de producción aprobaron. Tras iniciar el entorno local, `/` y `/mapa` respondieron HTTP 200 y el API público devolvió cuatro puntos sintéticos. La revisión visual en navegador a 1366×900 y 390×844 queda pendiente.


## CP-160 — Portada editorial y movimiento discreto (10/12/2026)

La solicitud actual sustituye la composición anterior: azul tinta `#315f86`, mapa real de demostración protagonista, titular breve, categorías del catálogo visual y pasos claros. No incluir fotos de ciudad inventadas, cifras promocionales ni atención municipal afirmada.

- Animación inicial breve, aparición de secciones al desplazarse y hover discretos; con movimiento reducido no hay traslaciones ni entrada que oculte contenido. El contenido sigue disponible sin IntersectionObserver.
- Navegación pública adaptable con menú móvil accesible, acceso, registro y enlaces reales; mapa y acciones conservan los destinos por rol. Portada sin acceso debe seguir siendo útil.
- Mantener carga, error y reintento del mapa, avisos académicos, privacidad, atribución y cobertura. Categorías dinámicas con iconos guardados.
- Inspeccionar portada completa, navegación, mapa y selección de categorías a 1366 y 390 px, con y sin movimiento reducido. Compilar y comprobar cero desbordes o errores de JavaScript.


## CP-161 — Vista urbana oscura inspirada en mapa de juego

El usuario rechazó CP-160 y pidió el mapa real de Cochabamba con estética tipo GTA V y una experiencia más animada. La nueva dirección sustituye la anterior: mapa monocromático oscuro, cabecera oscura, texto de entrada superpuesto, controles, selección, filtro y recorrido explícito de ejemplos. No se usan mapas ni recursos de Rockstar.

- El fondo sigue siendo el mapa real de OpenStreetMap con filtro visual; atribución y cobertura de demostración permanecen visibles. Color/icono de categoría y estado siguen independientes.
- El mapa permite buscar, filtrar, centrar y seleccionar; el recorrido de ejemplos solo empieza al pulsar su botón, se puede pausar y se detiene ante interacción/ocultación. No desplaza la página ni obliga a seguir la animación. En táctil se puede habilitar/deshabilitar arrastre para no atrapar el desplazamiento de página.
- El recorrido de uso se presenta en pestañas interactivas, operables con flechas y botones. Los ejemplos se identifican como demostración y no incluyen datos privados ni resultados inventados.
- Animación de cámara, cambios de panel, entrada y revelado respetan movimiento reducido. Carga, ausencia de coincidencias, error de datos/fondo y recuperación son legibles.
- Marca pública compartida sin SVG verde, menú móvil accesible, destinos por rol y registro/acceso conservados. Verificar todo en 1366 y 390 px con captura visual y prueba real.
