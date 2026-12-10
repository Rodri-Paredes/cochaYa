# Registro de cambios de cochaYa!

## 2026-12-10 — Vista urbana oscura y marca corregida (CP-161)

- Se corrigió la causa del logo verde: una regla antigua pintaba directamente el SVG. Marca compartida en portada, Iniciar sesión, Crear cuenta y explorador, con símbolo transparente sobre azul tinta. Color calculado verificado en ambos anchos.
- La nueva dirección solicitada sustituye CP-160: mapa real de Cochabamba monocromático oscuro, texto superpuesto, búsqueda, filtros, centrado, puntos seleccionables y recorrido de ejemplos con inicio/pausa explícitos. Atribución visible y arrastre táctil opcional.
- La guía de uso pasa a pestañas interactivas y vista guiada; cámara, transiciones y aparición respetan movimiento reducido. Menú móvil conserva Escape y foco.
- Login personal vacío y demostración bajo demanda; registro con contraseña visible/pista del mínimo, doble envío bloqueado y datos conservados ante error. Espera de acceso en el botón.
- Chrome real 1366/390: marca, filtros, búsqueda/recuperación, recorrido, guía/teclado, acceso y movimiento reducido aprobados, sin errores ni desbordamiento. Registro controlado y tres perfiles reales aprobados. Typecheck, lint dirigido, build y regresión de mapa/contrato/teclado aprobados. [Evidencia](evidencias/2026-12-10-cp161/README.md).

## 2026-12-10 — Identidad configurable y nueva portada (CP-160)

- Categorías con icono y color persistidos, biblioteca de 12 símbolos y paleta de 10 tonos, elección explícita en administración y vista previa de marcador. API/modelo validan los valores, conservan versiones y dan defaults compatibles a datos anteriores.
- Catálogo visual público con cinco campos mínimos; el mapa público conserva su contrato de siete campos. Web y Expo consumen la identidad elegida; formularios, leyendas y marcadores se actualizan desde el catálogo.
- Portada recompuesta con titular breve, mapa real como pieza principal, categorías dinámicas, pasos, estados y preguntas. Entrada y revelado al desplazarse con soporte de movimiento reducido; menú móvil operable con teclado. Acceso público alineado al azul tinta.
- Integración API **161/161**, contrato público **3/3**, identidad web/Expo, Typecheck, lint dirigido, build web y exportación iOS aprobados. Chrome a 1366/390 px: portada real y formulario/mapa con API controlada sin errores ni desbordes. [Evidencias](evidencias/2026-12-10-cp160/README.md).

## 2026-12-10 — Administración y azul tinta (CP-159)

- Usuarios, Categorías y Cuadrillas priorizan listado, búsqueda y acción de alta. Crear/editar abre un panel lateral con pie de acciones visible en escritorio y móvil. Usuarios usa directorio con roles y estado; categorías muestra identificación del mapa; cuadrillas presenta equipo, jefe e integrantes.
- Crear cuadrilla separa nombre, técnicos y coordinación; búsqueda de integrantes, contador, técnicos inactivos bloqueados y jefe limitado a los seleccionados. Los miembros inactivos de una cuadrilla antigua siguen visibles para retirarlos al editar.
- Conflictos conservan el formulario, el foco regresa al control de edición y el envío tiene exclusión de doble clic. Se corrigió el reinicio de página causado por el temporizador inicial de búsqueda. El código de categoría nueva se sugiere sin sobrescribir una edición manual.
- Preferencia final del usuario aplicada: azul tinta `#315f86`, hover `#254b6b`, controles secundarios neutros. Tokens compartidos, botones personalizados y Expo consumen la nueva dirección; estados/categorías de mapa conservan sus colores. Etiqueta de cierre de diálogos en español.
- Chrome real: 46 observaciones de rutas/formularios a 1366/390 px sin desbordamiento ni error JavaScript; 24 comprobaciones adicionales con API interceptada. Build/Typecheck web y Expo, exportación iOS y regresión de mapas/contrato público aprobados. [Evidencias](evidencias/2026-12-10-cp159/README.md).

## 2026-12-10 — Categorías y avance legibles en los mapas (CP-158)

- Categorías con color e icono estables; estado con insignia independiente y nombres completos. Leyendas compartidas en portada, explorador y mapas autenticados. Agua, alumbrado, áreas verdes, limpieza, baches e infraestructura tienen símbolos distintos; los catálogos adicionales conservan su nombre.
- Avance con cuatro pasos y distinción entre finalización técnica y cierre validado; rechazados y duplicados conservan su condición. Iconos de categoría en listas ciudadanas y técnicas.
- Explorador con texto mayor, filas de reportes, foco visible, selección sincronizada y leyenda siempre visible. Encuadre automático y zoom mínimo 13 en mapas públicos y de diálogo para admitir pantallas pequeñas.
- Expo comparte las identidades visuales; WebView con marcadores accesibles, leyenda y texto seguro. Typecheck y exportación iOS aprobados; sin comprobación física nueva en teléfono.
- Build web, ESLint dirigido, pruebas de identidad/seguridad y contrato público aprobados. Chrome: 12 observaciones a 1366/390 px sin desbordamiento ni errores. [Evidencia y reproducción](evidencias/2026-12-10-cp158/README.md).

## 2026-12-07 — Corrección final de la defensa privada (PD-02)

- Se corrigió la portada con el título completo de la tesis, se restauró la redacción formal del objetivo general y de los seis específicos y se eliminó la palabra descartada de la presentación.
- Se incorporaron requisitos funcionales y no funcionales, un diagrama de casos de uso con actores y asociaciones y logotipos auténticos de las tecnologías en el marco teórico. La metodología identifica el tablero GitHub Projects como incorporado retrospectivamente.
- El PDF nuevo de 40 diapositivas conserva capturas reales de producto, iPhone, tablero y pruebas HTTP. Se revisó la maquetación; la evidencia citada mantiene sus límites y no se atribuyen nuevas pruebas del software.

## 2026-12-06 — Presentación de defensa privada (PD-01)

- Se preparó un PDF 16:9 de 39 diapositivas con mayor variedad visual, logo institucional, objetivos repartidos, tres justificaciones, diagramas de lectura ampliada y menos pantallas repetidas del prototipo.
- Se añadieron capturas reales de GitHub Projects y solicitudes HTTP, evidencia de permisos, alcance explícito de las pruebas y método de estimación de Bs 31.746. Las recomendaciones tratan mejoras funcionales del producto.
- Se renderizaron e inspeccionaron todas las diapositivas en hojas de contacto y las críticas a tamaño completo; el original de 42 diapositivas quedó intacto. No se hicieron pruebas nuevas del software.

## 2026-12-03 — Rediseño visual web (CP-157)

- Se sustituyó la apariencia de tarjetas repetidas por un sistema de trabajo urbano: tipografía Fira Sans local en WOFF2, menú oscuro, encabezados con jerarquía, bordes discretos y controles consistentes. Ciudadano, técnico, administración y vistas públicas comparten la nueva dirección.
- Indicadores presenta los cuatro datos en una franja, filtros compactos, categorías, mapa de calor y tabla diaria con niveles de lectura distintos. Los tiempos de cierre inferiores a una hora se muestran sin un `0.00 d` engañoso.
- Se corrigieron el selector de roles móvil, los metadatos iniciales en inglés y el favicon heredado de Vite; la pestaña identifica cochaYa! en español.
- Auditoría Firefox de 40 combinaciones a 1366/390 px: cero desbordamientos y errores de consola. Regresión de Mis reportes, mapas, catálogos, indicadores e informe PDF aprobada. Capturas y resultados en `docs/evidencias/2026-12-03-cp157/`. Expo nativo no fue objeto de esta revisión visual.

## 2026-12-02 — Experiencia transversal en web (CP-156)

- Se revisaron 40 combinaciones de rutas públicas y de los tres roles a 1366 y 390 px. No se observaron desbordamientos horizontales ni errores de consola en el recorrido completo.
- Administración muestra primero los casos en pantallas estrechas; al elegir uno, lleva a su gestión. El respaldo local queda en una sección desplegable secundaria.
- Las acciones del técnico conservan texto en móvil y sus filtros no aparentan métricas vacías. Registrar incidencia usa un título coherente con el menú y pistas propias de cada categoría. El menú móvil cierra con Escape y declara el control que abre.
- TypeScript web y Expo, compilación web y ESLint dirigido aprobados (un aviso existente de Fast Refresh). La revisión visual se hizo en navegador, no en iPhone o Android nativos. Evidencia en `docs/evidencias/2026-12-02-cp156/`.
- El 03/12 se repitió la regresión de Mis reportes, mapas de ubicación, catálogos, indicadores e informe PDF en Firefox con la API y MongoDB de demostración: todos los controles pasaron y la consola quedó sin errores. Resultado en `docs/evidencias/2026-12-02-cp156/regresion/resultado.json`.

## 2026-12-02 — Lectura y navegación de Mis reportes (CP-155)

- Se separaron los filtros de categoría y estado que se superponían en móvil; búsqueda y acciones ahora conservan una disposición clara a 390 px.
- El detalle muestra el estado explicado y la última actualización, sitúa el evento más reciente primero, amplía las fotografías y ofrece el mapa centrado en la ubicación del reporte.
- Firefox real verificó lista, detalle y mapa a 390/1366 px sin errores de consola; typecheck, ESLint y build web aprobaron. Capturas en `docs/evidencias/2026-12-02-cp155/`.

## 2026-12-02 — Ubicación directa de la tarea técnica (CP-154)

- «Ver mapa» desde la ficha técnica centra la incidencia a zoom 17, muestra solo su punto y permite volver al detalle. El botón del encabezado conserva el mapa de la página actual.
- Firefox real comprobó ambos recorridos sin errores de consola; typecheck, ESLint de archivos modificados y build web aprobaron. Evidencia en `docs/evidencias/2026-12-02-cp154/`.

## 2026-12-02 — Consulta y gestión web acotadas (CP-153)

- Mis reportes y tareas técnicas consultan resúmenes paginados con filtros de categoría; sus mapas se abren dentro de la vista y muestran los puntos de la página. El detalle autorizado se solicita al seleccionarlo.
- Administración separa Usuarios, Categorías y Cuadrillas; permite generar contraseñas iniciales, designar jefe dentro del equipo y eliminar una categoría sin incidencias. La API informa correctamente el estado activo de los técnicos ofrecidos para cuadrillas.
- Indicadores desglosa los registros al seleccionar un día. El informe técnico reúne cuadrillas, asignaciones y avances por período y se puede guardar como PDF mediante la impresión del navegador.
- Firefox real, API/Mongo temporal (151/151), TypeScript, compilación web y ESLint verificaron el cambio. Se imprimió y revisó un PDF A4 de una página; las capturas, el PDF y el resultado están en `docs/evidencias/2026-11-30-cp153/`.

## 2026-11-30 — Inicio de Expo con IP de red actual (CP-152)

- `docs/start-expo-lan.cjs` detecta la interfaz LAN predeterminada, configura el QR de Expo y la URL de API móvil con la misma IP y permite reiniciar Metro al cambiar de Wi-Fi sin editar código.
- La demo local, web y API respondieron por LAN; Metro sirvió el bundle iOS con la API actual. La conexión en la red universitaria y la apertura en el teléfono se comprobarán allí.

## 2026-11-19 — Revisión inicial de tribunal (DOC-19)

- Copia de trabajo con marco teórico ampliado, diccionario de datos, seguridad, Scrum/Kanban, portada y conclusiones ajustadas.
- Ampliaciones de diagrama; render 209 páginas, 247 referencias de índice verificadas. Citas automáticas de Word aún no implementadas ni verificadas; documento no es entrega final.

## 2026-11-13 — Ampliación del tablero y capturas (DOC-18)

- Se añadieron 12 tarjetas retrospectivas de tareas ya comprobadas, con referencia a sus pruebas y alcance. Tablero privado: 34 tareas, sin retirar las 22 anteriores.
- Se capturó el tablero real y una tarjeta y se actualizó una copia de la tesis; render de 196 páginas y 231 referencias verificadas sin diferencias.

## 2026-11-13 — Carga de Registrar incidente (CP-151)

- Se incorporó la pantalla de reporte a la carga inicial de la web para que abrir «Registrar incidencia» no dependa de una importación diferida.
- Brave por HTTP/IP no exponía `crypto.randomUUID`; el formulario ahora genera una clave idempotente compatible y abre correctamente por LAN.

## 2026-11-11 — Capturas de tareas en capítulo II (DOC-17)

- Se pusieron tres capturas reales de tarjetas junto al tablero del capítulo II y se conservaron en el anexo.
- Numeración y referencias actualizadas; documento renderizado, 231 referencias sin diferencias.

## 2026-11-11 — Detalles de tareas de GitHub Projects (DOC-16)

- Se incorporaron tres capturas reales de tarjetas en los estados completado, verificación y pendiente al anexo D.5.
- Nuevo Word renderizado en 194 páginas; 231 referencias de índice verificadas sin diferencias. Sin nuevas pruebas de software.

## 2026-11-11 — Vista real en GitHub Projects (DOC-15)

- Se creó la vista Board con tres columnas en español y se alinearon las 22 tarjetas con su estado documentado.
- Captura real de GitHub incluida en nueva copia del Word, con fuente y fecha en la figura 2.23 y el anexo D.

## 2026-11-11 — Script de importación a GitHub Projects (DOC-14)

- Importador con vista previa, comprobación de acceso, privacidad y tarjetas identificadas para reejecución.
- Verificadas 22 filas y estados; GitHub Projects requiere ampliar autorización. No hubo escrituras remotas.

## 2026-11-11 — Tablero del backlog (DOC-13)

- Tablero local con tres columnas, búsqueda, criterios y evidencia de cada tarea. Fuente: backlog real del repositorio.
- Captura real incorporada en figura 2.23 del Word; procedencia y ejecución explicadas en anexo D.

## 2026-11-11 — Capturas reales y anexos integrados (DOC-12)

- Se reemplazaron las láminas de gestión reconstruidas por capturas reales de fuentes del repositorio, con procedencia explícita.
- Se incorporaron respuestas API, persistencia MongoDB y registros originales en los anexos B/C; fuentes de gestión en D. Eliminada la dependencia documental del ZIP.
- Word conservado en una nueva entrega; 192 páginas renderizadas y 231 referencias de índice verificadas sin diferencias. Sin nuevas pruebas funcionales.

## 2026-11-11 — Redacción de evidencia móvil (DOC-11)

- Se reformuló el alcance móvil en el Word final conforme a las capturas y se enlazó la persistencia con las pruebas técnicas independientes. Se mantuvieron formato, fotos, figuras e índices. Corrección de fechas de referencia y voz académica. Sin nuevas pruebas funcionales.

## 2026-11-11 — Capturas de envío en iPhone (E-MOV-01 / DOC-10)

- Se incorporaron las dos capturas originales entregadas por el usuario, con modelo y versiones comunicadas, al capítulo III y al registro de pruebas; también se añadieron al anexo de evidencias.
- Se revisaron las 158 páginas en vista general y las páginas intervenidas, y se comprobaron 228 referencias de índice sin diferencias. La imagen no verifica por sí sola persistencia ni sustituye la evaluación móvil completa.

## 2026-11-11 — Preparar Expo para evidencia en iPhone (CP-150)

- Se iniciaron MongoDB, API, web y Metro para Expo Go SDK 58 por LAN; se comprobó el paquete iOS HTTP 200 con la API configurada. La prueba física y la captura permanecen pendientes.

## 2026-11-11 — Evidencias técnicas y seguimiento ampliados (DOC-09)

- Se preparó una revisión documental con relaciones de clases y MongoDB conectadas, y una vista de cambios fechados de Git junto al tablero retrospectivo.
- Se repitió la prueba aislada y se conservaron respuestas, documentos MongoDB y referencias GridFS sin credenciales. El ZIP incluye código y una variante portable que se reprodujo desde una extracción con dependencias locales. Queda pendiente la evidencia física del iPhone y no se atribuyen reuniones o sprints no documentados.

## 2026-11-11 — Observaciones adicionales del tutor (DOC-08)

- Se corrigió una copia de la V2: modelos de dominio y datos, componentes, despliegue, explicación de la herramienta HTTP y evidencia de gestión reconstruida. Se aclararon sus limitaciones y las de la prueba física.
- Se repitió la cohorte con las tres categorías del alcance en MongoDB temporal y se conservaron las respuestas con redacciones de seguridad. Render de 155 páginas y 226 referencias de índice verificadas; falta documentación histórica de las iteraciones y captura del iPhone.

## 2026-11-09 — Recuperar conexión de Expo tras cambio de red

- La computadora cambió de IP y Expo conservaba la dirección anterior. Se reinició solo Metro con la IP LAN vigente, se comprobó la API en el bundle iOS y el usuario confirmó que vuelve a abrir y cargar reportes en el iPhone. La base y los demás servicios se conservaron.

## 2026-11-09 — Pasos claros de ubicación y atención técnica (CP-148)

- Expo exige confirmar el punto antes de buscar reportes cercanos y muestra el error de búsqueda junto al control. La consulta GPS se detiene tras 20 s y ofrece usar el mapa; una respuesta tardía no modifica las coordenadas.
- Web y Expo aclaran que los avances guardados permanecen en el historial y qué foto y descripción se requieren para resolver. Firefox/API sintética verificó guardado de avance y resolución; pasaron 7 pruebas de búsqueda, 5 de tiempos, typecheck móvil, build web y bundle iOS. Faltan las comprobaciones en iPhone.

## 2026-11-09 — Asignación sin motivo manual (CP-147)

- Web y Expo permiten asignar y cambiar prioridad sin solicitar una justificación escrita. El cliente registra una descripción neutral compatible con la API actual; rechazo, duplicidad y cierre siguen pidiendo motivo. No se reinició el servicio ni se modificó el reporte del usuario.
- Firefox/API sintética verificó selección, confirmación, fallo y reintento; integración API 139/139 en Mongo aislado confirmó historial y visibilidad para técnico; suite móvil 8/8 y typechecks aprobados. Pendientes interacción con el caso de presentación y prueba móvil física.

## 2026-11-09 — Asignación visible y fotos grandes (CP-145/146)

- Administración web muestra la asignación abierta, permite escoger técnico antes de escribir el motivo y exige confirmación explícita; mantiene el borrador ante error. Firefox con API sintética probó selección sin envío, fallo/reintento y guardado; en la sesión real solo se inspeccionaron los controles.
- Web prepara localmente fotos de más de 5 MB en reportes y evidencias; Expo admite originales hasta 50 MB y mantiene la compresión al enviar. La API conserva su límite de 5 MB y moderación. Firefox probó imágenes sintéticas grandes en los dos formularios; Expo Android emulado aceptó una imagen sintética de 5.769.325 bytes como evidencia tras recargar. No se envió desde el emulador ni se validó aún en iPhone.

## 2026-11-09 — Actualización automática de bandejas (CP-144)

- Administración y técnicos consultan listas autorizadas cada 10 segundos mientras la vista está activa, en web y Expo. La actualización preserva los formularios y el detalle; una falla conserva la lista y muestra un aviso. La asignación administrativa continúa siendo necesaria para que un técnico vea un reporte.
- Firefox con API sintética observó un reporte nuevo en administración y una asignación nueva en técnico sin perder borradores; se comprobó fallo y recuperación en técnico. Build web, typecheck web/móvil, pruebas de sondeo y bundle iOS pasaron. Pendiente recorrido con dos sesiones reales y prueba táctil Expo en iPhone; no es push ni actualización instantánea.

## 2026-11-09 — Presentación web e iPhone y teclado Expo (CP-142/143)

- Se verificaron web y API HTTP 200, Metro local y LAN, bundle iOS HTTP 200 con API de red y acceso de los tres perfiles de demostración. Pasaron los typechecks web y móvil y las comprobaciones móviles de renderizado de cercanos, búsqueda, envío y consulta de confirmación. La disponibilidad de red debe confirmarse en el teléfono.
- Tras la aceptación de licencia, se ejecutó Expo Go 58 en emulador Android 35 y se ajustó el login para desplazar el campo enfocado con teclado. El correo quedó visible en la prueba observada; la contraseña, el botón, el cierre y el comportamiento iPhone permanecen pendientes de revisión.

## 2026-11-05 — Preparación de pruebas móviles autónomas (CP-142)

- Se instaló la skill oficial de Expo para simuladores, se comprobó que el simulador remoto no está habilitado para la cuenta y se prepararon herramientas Android/Java aisladas en `.local`. No se detectó teléfono Android o iPhone por USB.
- La instalación del emulador quedó pendiente de aceptación de la licencia de Google; no se ejecutaron pruebas nativas y se conserva la aplicación de presentación.

## 2026-11-05 — Recorrido entre roles y recuperación aislada (CP-141)

- Se verificó un caso sintético desde creación por API hasta asignación, atención, avance y cierre por web, con resolución por API; se comprobó su historial, foto y aviso en la cuenta ciudadana. No se usó la base de presentación.
- Pasaron almacenamiento GridFS, persistencia tras reiniciar API y recuperación de respaldo en MongoDB temporal; las limitaciones de operación real siguen abiertas. La comprobación estática móvil ahora revisa texto literal en contenedores nativos de todos los archivos TSX principales.

## 2026-11-05 — Revisión de flujos y punto de reporte web (CP-140)

- Mover el punto del mapa invalida su confirmación y las coincidencias previas; se requiere confirmar el nuevo punto antes de consultar o enviar. Se reemplazó la dirección ficticia y el campo no persistido por coordenadas.
- Se aclararon las etiquetas del panel ciudadano, el significado de «En proceso» y el singular accesible del contador del mapa. Revisión web manual y pruebas de API en base aislada: 139 de integración y 81 de cierre; no sustituyen pruebas completas en dispositivos ni push real.

## 2026-11-05 — Error al mostrar coincidencias cercanas (CP-139)

- Se eliminó un espacio literal que React Native interpretaba como texto fuera de `Text` y se añadió una comprobación estática de JSX para la vista a CI. TypeScript y 7 pruebas de búsqueda pasaron; bundle iOS HTTP 200. Confirmación física pendiente.

## 2026-11-05 — Más información de reportes cercanos en Expo (CP-138)

- La coincidencia ahora presenta estado y fecha y se despliega dentro del formulario. Para un reporte de la propia cuenta carga la descripción y la primera foto desde el detalle autorizado, con espera y reintento; los casos ajenos mantienen las restricciones existentes.
- TypeScript, 7 pruebas de búsqueda, 5 de envío y el bundle iOS aprobaron. La interfaz y la foto necesitan verificación física en iPhone.

## 2026-11-05 — Confirmación indebida al obtener ubicación (CP-137)

- Se corrigió una regresión de CP-136: el modal de éxito solo muestra «Reporte recibido» cuando realmente existe una confirmación. TypeScript, 5 pruebas existentes de envío y el bundle iOS aprobaron; la revisión de la animación en iPhone está pendiente.

## 2026-11-05 — Apertura de Mis reportes tras enviar en Expo (CP-136)

- La confirmación y la carga usan una sola ventana nativa; «Mis reportes» abre la lista sin una nueva espera bloqueante y restablece los filtros. La actualización continúa en segundo plano y la creación confirmada se conserva como resumen liviano.
- Pasaron 5 pruebas de envío, 4 de consulta de estado y TypeScript; Metro entregó el bundle iOS con la corrección. El usuario confirmó que la lista abre y responde en iPhone; falta comprobar por separado el caso nuevo y su detalle.

## 2026-11-05 — Compatibilidad Expo Go en iPhone (CP-135)

- Se actualizó la aplicación móvil a Expo SDK 58 y módulos compatibles, preservando los cambios existentes. Se ajustaron tipos de React Native para mantener el desplazamiento y el control del estado de la app.
- TypeScript, comprobación de dependencias y 22 casos enfocados pasaron; los bundles iOS/Android respondieron HTTP 200. El usuario confirmó que la app abre en iPhone; los demás recorridos y push real no se dan por verificados.

## 2026-11-04 — Iniciar entorno para presentación (CP-134)

- Se iniciaron MongoDB de demostración, API, web y Expo Go; al cambiar la red se actualizó Metro para `192.168.0.38` y se comprobó la respuesta de los servicios. Queda pendiente que el usuario confirme la apertura en su teléfono.

## 2026-11-04 — Carátula y consistencia de la revisión del tutor (DOC-07)

- Se creó una revisión Word nueva, conservando las anteriores, con carátula ajustada al modelo; siglas ordenadas, bibliografía con sangría y cursivas, referencia NIST actualizada y título del perfil cotejado con el original.
- Se ampliaron las clases de dominio, se corrigió el flujo de asignación y la representación de permisos, y se actualizó la fila de indicadores del apéndice. Se eliminó una página casi vacía y se recalcularon la numeración y los índices.
- La inspección general y de páginas modificadas no sustituye la revisión individual completa ni acredita las evidencias de iPhone, las prácticas Scrum o los participantes todavía pendientes. [Auditoría](documentos/AUDITORIA-TUTOR-2026-11-04.md).

## 2026-11-03 — Correcciones del tutor y evidencia de API (DOC-06)

- Se preparó una nueva versión integrada de la tesis sin modificar la versión anterior: límites, siglas, análisis mixto, seguridad, bibliografía, modelos y ciclos de estado se contrastaron con el código. Se incorporaron diagramas y ejemplos de contratos HTTP reales.
- Se capturaron resultados HTTP con datos sintéticos y MongoDB temporal, recuperación y el panel con cinco casos controlados. La competencia de asignación entre dos administradores devolvió una respuesta 200 y otra 409; se verificó un único evento. El fixture fotográfico utilizó moderación simulada.
- Integración: 139 comprobaciones; unitarias: 51 casos aprobados. La tasa de cierre de cohorte se calcula manualmente; la ejecución móvil completa, evidencia de iPhone y registros de eventos Scrum permanecen pendientes. Se añadió el resumen del presupuesto pragmático por Bs 31.746.
- El documento se renderizó; se revisaron las páginas en vista general y las páginas modificadas de detalle, además de las referencias de página. Se conserva el proyecto privado. Ver [DOC-06](TEST-MATRIX.md) y [contexto](CONTEXTO-PARA-IA.md).

## 2026-10-27 — Completar la carta de aprobación del tutor (DOC-05)

- Se creó `docs/entrega/Carta_Aprobacion_Documento_Tutor_Reyes_Paredes.docx` a partir de la plantilla institucional, sin modificar el archivo original de Descargas.
- Se actualizaron la fecha, el título completo del proyecto, el postulante y el tutor. El cuerpo quedó en singular y se corrigió su concordancia, conservando Times New Roman 12, márgenes, alineaciones, negritas y bloque de firma.
- La comparación estructural confirmó una página y una sección con la misma geometría; únicamente cambiaron `word/document.xml` y los campos de autor de `docProps/core.xml`. La inspección visual final no encontró cortes ni desbordamientos.

## 2026-10-27 — Ajustar la tesis al modelo docente y ampliar capturas (DOC-04)

- Se corrigió el formato de la versión para tutor usando medidas del PDF: carta, Arial 11, jerarquía de negritas/cursivas, portada, separadores, índices y numeración superior. Figuras y cuadros/tablas se numeran por capítulo.
- El capítulo III incorpora 16 capturas reales archivadas, ocho más que DOC-03, con fuentes, fechas, explicación y alcance. Se actualizó el registro técnico sin presentar pruebas pendientes como aprobadas.
- Se conserva el capítulo IV pragmático, su presupuesto y diez expresiones matemáticas editables. Se compactó su conclusión para evitar cuatro líneas aisladas en otra página.
- Render final de 119 páginas revisado visualmente; 188 referencias de página, 192 destinos y 96 encabezados verificados, sin discrepancias ni enlaces internos rotos. Fuente integrada anterior intacta; no cambia software. [Registro y fuentes](documentos/REVISION-MODELO-2026-10-27.md).

## 2026-10-27 — Preparar el avance académico para tutor (DOC-03)

- Se creó `docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Para_Tutor.docx`, conservando intacto el archivo fuente. Las figuras 11–18 del capítulo III se sustituyeron por capturas reales de las vistas web con fechas y datos sintéticos identificados; se actualizaron los pies y los índices.
- Se renderizaron y revisaron visualmente las 104 páginas, incluidos el capítulo III, la figura de indicadores, recuperación, formato e índices. La evidencia refleja el estado real del software y mantiene explícitos los pendientes que no se pueden declarar aprobados con una captura.
- No cambia software. El DOCX es un avance preparado para tutor; las pruebas nativas, la validación con participantes y los indicadores pendientes siguen abiertos. Ver [DOC-03](TEST-MATRIX.md) y [contexto portable](CONTEXTO-PARA-IA.md).

## 2026-10-21 — Dejar Expo Go listo para revisión física (CP-133)

- Se reutilizaron los servicios locales y se abrió Metro en `exp://192.168.0.38:8081`, configurado para llamar a la API por LAN. Metro y API respondieron; los bundles iOS y Android terminaron con HTTP 200 (8.780.747 y 8.791.500 bytes).
- Esto verifica disponibilidad de servidor/paquetes, no el uso en teléfono. Falta escanear el QR vigente desde Expo Go en la misma Wi-Fi y comprobar la pantalla. [Evidencia](evidencias/2026-10-21/expo-preview.json).

## 2026-10-21 — Hacer útil la portada como guía del servicio (CP-132)

- La portada ahora explica qué ofrece cochaYa! en Cochabamba, conserva el mapa/feed público y amplía categorías con ejemplos, requisitos reales para reportar y significado de estados. Se quitaron el copy promocional y los números decorativos; las acciones existentes siguen funcionando y el explorador completo permanece en `/mapa`.
- Typecheck, ESLint dirigido, build, **3/3 pruebas** de datos/filtros y respuestas HTTP 200 de `/` y `/mapa` aprobaron; el API devolvió cuatro reportes sintéticos. La inspección visual en escritorio y móvil queda pendiente tras recargar la página.


## 2026-10-19 — Recuperar la portada útil y sumar consulta pública (CP-131)

- La raíz vuelve a explicar el servicio y conserva categorías y pasos. Al lado, un mapa público comparte sus datos con una lista compacta de reportes recientes; el botón “Ver reportes” lleva al explorador con filtros en `/mapa`.
- Se conservan estados de carga, error con reintento y lista vacía, rutas de sesión, cobertura y campos públicos autorizados. Typecheck, ESLint dirigido, build de producción y pruebas del contrato/filtros **3/3** aprobaron. Falta inspección visual manual en escritorio y móvil.

## 2026-10-19 — Abrir en un explorador cívico, no en una landing (CP-130)

- La ruta `/` ahora muestra una aplicación pública de consulta: mapa amplio, lista de reportes, búsqueda, filtros por categoría/estado y selección sincronizada entre filas y marcadores. `/mapa` usa la misma pantalla. Acceso y reporte se dirigen según la sesión.
- Solo se aceptan los campos de mapa público y coordenadas dentro de la cobertura rectangular de demostración; categorías conocidas se presentan en español. Carga, error/reintento y lista vacía tienen estados separados. No hay secciones promocionales en el inicio.
- Typecheck, ESLint dirigido y tres pruebas del parser/filtros aprobaron; build de producción aprobado. La demo respondió HTTP 200 en `/` y `/mapa`; el mismo parser aplicado a la API devolvió cuatro registros sintéticos válidos con etiquetas de categoría en español. Inspección visual manual en escritorio y móvil aún pendiente.

## 2026-10-19 — Mejorar la lectura de categorías y pasos (CP-129)

- Se ampliaron los títulos, descripciones y nombres de categoría; los iconos ahora tienen una base azul suave para distinguirlos. Los tres pasos forman una franja azul noche con números, títulos y descripciones legibles. También aumentó el texto del pie.
- Typecheck, ESLint, build y `git diff --check` aprobaron. La hoja de estilos actualizada, la portada y la API responden HTTP 200. La revisión visual tras recargar el navegador queda pendiente.

## 2026-10-19 — Rediseñar la portada como consola cívica (CP-128)

- Se reemplazó la composición promocional por un espacio de trabajo: panel azul noche con ubicación, explicación, acceso y aviso académico junto a un mapa público más amplio. El área cartográfica usa una textura de curvas sutil; las categorías y los pasos permanecen como referencias compactas.
- Móvil apila acciones y mapa; los botones se adaptan a pantallas estrechas. Se conservaron rutas y datos de demostración. Typecheck, ESLint dirigido y build aprobaron; el módulo actualizado y la web responden HTTP 200. Falta revisión visual del navegador en escritorio/móvil.

## 2026-10-19 — Llevar la portada al inicio del servicio ciudadano (CP-127)

- Se redujo el titular y el texto promocional, se integró el aviso académico en una franja compacta, y el mapa público pasa a ser el foco principal. Categorías y pasos se presentan como índices sencillos, sin bloque de registro repetido.
- El mapa ya no enseña un contador que podía indicar cero mientras cargaba. Se conservaron rutas, leyenda, cobertura y datos sintéticos. Typecheck, ESLint dirigido y build web aprobaron. Después se inició la demo: `/`, `/mapa` y el API respondieron HTTP 200; visual de escritorio/móvil queda pendiente.

## 2026-10-18 — Abrir una vista pública amplia desde “Explorar el mapa” (CP-126)

- Los enlaces “Mapa” y “Explorar el mapa” ahora abren `/mapa`, una pantalla pública dedicada con controles para acercar y desplazar, marcadores con popups y una acción clara para volver a la portada. No requiere sesión y mantiene la cobertura y los datos sintéticos públicos.
- Firefox comprobó los dos enlaces, acceso sin sesión, cuatro puntos y popups, vista a 1366/390 px y ausencia de errores JavaScript dentro de una regresión de **58 comprobaciones**. Typecheck, ESLint y build web aprobaron. Servicios locales iniciados y mapa abierto en el navegador con cuatro marcadores. [CP-126](evidencias/2026-10-18T224747759Z/tema/resultado.json); [mapa escritorio](evidencias/2026-10-18T224747759Z/tema/public-mapa-1366.png); [mapa móvil](evidencias/2026-10-18T224747759Z/tema/public-mapa-390.png).

## 2026-10-18 — Mejorar el mapa y abrir reportes desde sus marcadores (CP-125)

- La vista de mapa ahora tiene resumen del área, cantidad de reportes, leyenda por estado, controles y estados claros de carga/error/vacío. Los marcadores cambian de color según el estado; al tocarlos, el mapa se acerca y muestra título, categoría, fecha y una acción para abrir el detalle autorizado en Mis reportes.
- Se ajustó el contraste del botón del popup para que Leaflet no oculte su etiqueta. Firefox con API sintética aprobó **54 comprobaciones** en 1366/390 px, incluido el destino del reporte y el texto visible; sin errores JavaScript. Typecheck, ESLint y build web aprobaron. Falta validar con cuenta real y en Safari/Chrome móviles. [CP-125](evidencias/2026-10-18T213107918Z/tema/resultado.json); [captura móvil](evidencias/2026-10-18T213107918Z/tema/citizen-city-map-popup-390.png).

## 2026-10-18 — Mejorar la consulta de Mis reportes (CP-124)

- La lista ahora muestra un reporte por fila con estado, categoría y fecha, sin repetir códigos extensos. En escritorio, el detalle se abre junto a la lista; en móvil ocupa una vista enfocada con una acción para volver. Se conservan fotos, descripción, Historial, filtros, consultas autorizadas y opción de reintento.
- Firefox y API sintética aprobaron **52 comprobaciones**: escritorio, móvil 390×844, respuesta atrasada, identificador no autorizado y recuperación ante errores; no hubo errores JavaScript. Typecheck, ESLint y build aprobaron. Pendiente validar en teléfono y con cuenta real. [CP-124](evidencias/2026-10-18T210745196Z/tema/resultado.json).

## 2026-10-17 — Conectar el login web por LAN y adaptarlo al teclado móvil (CP-123)

- La web usa `/api` en el mismo origen y Vite reenvía las solicitudes al puerto configurado de la API; abrir cochaYa! desde el teléfono ya no apunta al `localhost` del propio teléfono. El formulario mide `VisualViewport`, mantiene el campo activo y el botón accesibles con scroll, reduce suavemente el contenido secundario mientras aparece el teclado y recupera la presentación al cerrarlo.
- El acceso de demostración llegó a `/dashboard`; por la IP LAN, login respondió 200 y una llamada de credenciales ficticias llegó a API (401 esperado). Firefox simuló teclado en 390×844 y 360×740: **14/14** comprobaciones, sin desbordamiento ni errores JavaScript. También aprobaron 3 pruebas unitarias, typecheck, ESLint y build web. La comprobación física en Safari iPhone y Chrome Android sigue pendiente. [CP-123](evidencias/2026-10-17/auth/login-viewport.json).

## 2026-10-17 — Evitar el cierre de Expo Go Android por push remoto (CP-122)

- `expo-notifications` se carga solo fuera de Expo Go, porque su inicializador registra un listener de token push que SDK 53+ no admite en Expo Go Android. Los avisos internos continúan disponibles; una compilación de desarrollo conserva registro y recepción push.
- El guard pasó 2/2, la prueba de permisos, el typecheck y la exportación Android aprobaron. El usuario debe recargar Expo Go en Android para confirmar el inicio físico. [Evidencia CP-122](evidencias/2026-10-17/notifications/expo-go-guard.json).

## 2026-10-17 — Preparar un QR Expo Go vigente para Android (CP-121)

- El puerto 8081 ya estaba usando esta app; se conservó y se dejó una nueva sesión Expo Go en 8083. Metro y bundle Android respondieron HTTP 200, y la API contestó por LAN.
- URI para abrir en Android: `exp://192.168.0.38:8083`. La prueba física de Expo Go sigue pendiente; también quedan pendientes los recorridos con foto, avisos, técnico y administración. [Evidencia CP-121](evidencias/2026-10-17/runtime/android-qr-current.json).

## 2026-10-17 — Comprobar reintentos simultáneos de reportes (CP-120)

- Se añadió una prueba de integración que envía dos creaciones en paralelo con la misma clave idempotente y verifica que ambas respuestas comparten el ID y que MongoDB conserva un solo reporte. Una cuenta distinta puede reutilizar la misma cadena sin recibir ese reporte. No se modificó la lógica de producción.
- Integración con API real y MongoDB temporal aislado: **139/139** comprobaciones aprobadas. La demostración del timeout y reintento desde teléfonos sigue pendiente. [Evidencia CP-120](evidencias/2026-10-17/report/idempotency-concurrency.json).

## 2026-10-17 — Sincronizar la bandeja Expo al volver a primer plano (CP-119)

- El sondeo de avisos funciona solo con sesión y en la pantalla Avisos; en segundo plano queda inactivo y al volver a primer plano actualiza de inmediato. Al abandonar la pantalla se limpian el temporizador y la escucha de ciclo de vida.
- Pruebas específicas **3/3**, contrato de bandeja **5/5**, apertura de avisos **6/6**, typecheck y exportaciones Expo iOS/Android aprobaron localmente. La comprobación visible de caída/recuperación en teléfono permanece pendiente. [Evidencia CP-119](evidencias/2026-10-17/notifications/polling.json).

## 2026-10-17 — Evitar restauración tardía de sesión Expo (CP-117)

- Las renovaciones de token quedan asociadas a la generación y cuenta que las inició. Un cierre de sesión o ingreso posterior descarta el resultado viejo; guardar el perfil conserva el token más reciente y la limpieza local es idempotente.
- La limpieza de una sesión dañada al iniciar también usa la generación y el contenido originales; no puede borrar una sesión válida guardada después.
- Ciclo de sesión 9/9, contrato 11/11, typecheck y exportación Expo Android/iOS aprobados localmente. GitHub Actions completo pasó para `3e9a073` ([run 39051400985](https://github.com/Rodri-Paredes/cochaYa/actions/runs/39051400985)); la restauración y el cierre en teléfono siguen pendientes. [Evidencia CP-117](evidencias/2026-10-17/auth/session-lifecycle.json).

## 2026-10-17 — Mostrar QR Expo Go en puerto alternativo (CP-118)

- El puerto 8081 ya estaba ocupado y no se detuvo su proceso. Expo quedó activo en modo Expo Go por `exp://192.168.0.38:8082`; Metro, bundle Android y API responden HTTP 200. Falta confirmar Android con este QR nuevo. [Evidencia CP-118](evidencias/2026-10-17/runtime/android-qr.json).

## 2026-10-17 — Evitar reutilizar una API local desactualizada (CP-116)

- La API publica una huella SHA-256 de sus fuentes y manifiestos; no incluye configuración, datos ni secretos. El lanzador compara el servicio activo con el código actual y, ante discrepancia, informa sin detener el proceso que pertenece a otra terminal.
- Contratos 5/5, ciclo del lanzador 6/6, ocho suites unitarias backend e integración API 138/138 pasaron localmente. La API activa coincide y el lanzador reutiliza los servicios actuales. GitHub Actions completo pasó: [run 39049316451](https://github.com/Rodri-Paredes/cochaYa/actions/runs/39049316451). [Evidencia](evidencias/2026-10-17/runtime/api-fingerprint.json).

## 2026-10-17 — Reiniciar la demo con el código actualizado (CP-115)

- La API activa desde el 13/10 precedía la moderación de imágenes del 16/10. Se reinició ordenadamente el lanzador de cochaYa! desde el código vigente y se conservó la carpeta persistente de MongoDB; luego Metro se reinició con caché limpia y generó un QR nuevo.
- API/web y Metro responden HTTP 200; los bundles de iOS/Android contienen la API LAN actual y el timeout CP-110. La confirmación de Expo Go en Android, la galería y el envío de fotos siguen pendientes de teléfono. [Evidencia](evidencias/2026-10-17/runtime/refresh.json).

## 2026-10-17 — Recorrer las rutas protegidas de la API (CP-114)

- La suite de cierre prueba 27 métodos protegidos sin sesión (todos 401), 12 operaciones administrativas con ciudadano y técnico (todas 403) y el mapa público con su respuesta limitada a casos sintéticos.
- Cierre API **81/81** en MongoMemoryServer temporal y GitHub Actions completo aprobado para el commit `31c4736` ([run 39047895087](https://github.com/Rodri-Paredes/cochaYa/actions/runs/39047895087)). No se modificó comportamiento; HTTPS de piloto y pruebas en dispositivos siguen pendientes. [Matriz CP-114](TEST-MATRIX.md).

## 2026-10-17 — Comprobar la entrega del paquete Android en Metro (CP-112)

- La API y Metro siguen respondiendo por LAN. Android Expo Go reporta que no carga, aunque Metro genera correctamente el bundle Android actual (9.286.363 bytes, HTTP 200) y este contiene la recuperación CP-110. Esto reduce el diagnóstico al dispositivo/red/Expo Go; falta capturar el error exacto en Android. iPhone abre, pero el selector/envío de fotos aún no se verificó. [Evidencia CP-112](evidencias/2026-10-16/runtime/photo-test-ready.json).

## 2026-10-16 — Proteger la baja lógica de técnicos con trabajo activo (CP-113)

- La API bloquea desactivar a un técnico que pertenece a una cuadrilla activa o tiene incidencias pendientes/en atención. Devuelve instrucciones para resolver esas dependencias y conserva su estado; tras retirarlo de cuadrillas y reasignar tareas abiertas, permite la baja y revoca sus sesiones.
- Integración API **138/138** en MongoDB temporal, con casos separados para cuadrilla activa sin tareas, tarea abierta, reasignación previa y baja sin dependencias. La baja rechazada conserva `active: true`; la baja permitida invalida el token. [Matriz CP-113](TEST-MATRIX.md).
- El 17/10, GitHub Actions completo pasó para `5a2dc43` ([run 38983180247](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38983180247)): API, build web, tipos Expo y exportaciones iOS/Android.

## 2026-10-16 — Dejar lista la demo LAN para probar fotos en iPhone (CP-112)

- Web, API y MongoDB ya estaban activos; el lanzador los reutilizó. Metro y la API LAN responden en `192.168.0.38`; el proceso Expo apunta a la API actual y sirvió el bundle iOS de CP-110. No se inició ni reemplazó base de datos.
- Expo Go abre en iPhone según la confirmación previa del usuario; seleccionar/enviar fotos y Android siguen pendientes. [Evidencia](evidencias/2026-10-16/runtime/photo-test-ready.json).

## 2026-10-16 — Alinear y proteger la descarga de indicadores (CP-111)

- La API y la interfaz usan `cochaYa!-incidencias.csv`. El navegador conserva el enlace temporal durante un segundo después de pulsarlo y luego limpia el enlace y la URL.
- Cierre de backend pasó 30/30; Firefox 149 pasó 33 comprobaciones administrativas, incluidas dos de exportación, sin errores JavaScript. Build web y revisión de sintaxis aprobaron. La descarga se inspeccionó con API sintética; el navegador real no guardó un archivo durante esta verificación. [Evidencia](evidencias/2026-10-16/csv-export/resultado.json).

## 2026-10-16 — Recuperar el selector de fotos que no responde (CP-110)

- Cámara/galería y el permiso de cámara ahora vencen a los 60 segundos con un error recuperable. Si el selector nativo devuelve una foto tarde, se descarta; el formulario no añade ese resultado ni mantiene bloqueados los botones.
- Todas las suites móviles definidas en CI, el typecheck y la exportación Expo para iOS/Android aprobaron localmente. El usuario confirmó que Expo Go abre en iPhone; selección/envío de fotos en el teléfono y carga en Android siguen pendientes. [Evidencia](evidencias/2026-10-16/photo-picker/resultado.json).
- Inspección del SDK instalado: `shouldDownloadFromNetwork` se aplica a la ruta de video y no controla la carga de fotos de PHPicker; no se afirma que una foto de iCloud evite descargarse. [Criterio 35](../specs/features/reporte-rapido.md); estado detallado en [la matriz](TEST-MATRIX.md).

## 2026-10-16 — Comprobar disponibilidad actual de la demo (CP-109)

- Web y API responden por la LAN actual; el mapa público entrega cuatro marcadores sintéticos y solo los siete campos permitidos. La portada mostró cero errores JavaScript.
- Metro está activo con SDK 57 y referencia la API de la misma LAN. Después, el usuario confirmó que la app abre en iPhone; Android y la selección/envío de fotos no están confirmados. [Evidencia](evidencias/2026-10-16/runtime/landing-lan.json).

## 2026-10-16 — Validar la respuesta de reportes cercanos (CP-108)

- Web y Expo validan que la API devuelva una lista de reportes con identificador y título antes de mostrar coincidencias. Un 2xx vacío/ilegible da un error recuperable; los resultados anteriores se limpian y el usuario puede consultar de nuevo sin romper la pantalla.
- Firefox 149 pasó 14/14 comprobaciones con API sintética, incluidas respuesta malformada y recuperación, cero errores JavaScript. Parser web 2/2, controlador Expo 7/7, typecheck, build web y exportaciones Expo iOS/Android aprobaron localmente. GitHub Actions completo también pasó para el commit `dcae184` ([run 38978300552](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38978300552)). La interacción táctil en teléfono sigue pendiente. [Evidencia](evidencias/2026-10-16/nearby-contract/resultado.json).
- Criterio: [reporte rápido, 34](../specs/features/reporte-rapido.md).

## 2026-10-16 — Evitar coincidencias cercanas obsoletas al cambiar el reporte (CP-107)

- Web y Expo limpian coincidencias al cambiar categoría o ubicación y descartan la respuesta de una consulta iniciada con criterios anteriores. Web identifica la carga y no anuncia resultados hasta que concluye la consulta actual.
- Firefox 149 pasó 13/13 comprobaciones del flujo de reporte con API sintética, incluidas respuesta anterior retenida, cambio de categoría y de punto; cero errores JavaScript. El controlador Expo aprobó cuatro pruebas de categoría, coordenadas, error tardío y recuperación; build web, typecheck web/Expo y exportaciones iOS/Android aprobaron. GitHub Actions completo pasó los comandos de CP-107/108 en el run [38978300552](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38978300552). La prueba en dispositivo sigue pendiente. [Evidencia Firefox](evidencias/2026-10-16/nearby-search/resultado.json).
- Falta comprobar selección de categoría/ubicación y consulta en curso en iPhone y Android. Especificación: [reporte rápido, criterio 33](../specs/features/reporte-rapido.md).

## 2026-10-16 — Cerrar recorridos web de avisos en Firefox (CP-106)

- El verificador de Firefox ahora espera a que cada ruta/paginación termine de cargar antes de continuar; así no confunde módulos interrumpidos por el propio cambio de pantalla con errores de la aplicación.
- CP-106 pasó 50 comprobaciones con API sintética: 19 combinaciones de ruta/rol a 1366/390 px, filtros/lecturas, retención ante 2xx incompleto, fallo y recuperación del sondeo, respuesta anterior descartada, última página vacía, acceso al caso y reintentos de error 403/503. Cero excepciones JavaScript. [Resultado y capturas](evidencias/2026-10-16T222132076Z/tema/resultado.json).
- Queda pendiente recorrer Avisos Expo en un teléfono; push real mantiene sus requisitos de credenciales y cliente de desarrollo. La prueba usa API sintética y no sustituye el servicio real.

## 2026-10-16 — Corregir carga de módulos en Vite y verificar respaldo en Firefox (CP-105)

- El servidor web de desarrollo no podía resolver importaciones nombradas desde un módulo CommonJS. El helper web ahora es TypeScript/ESM y su suite conserva las cuatro pruebas de timeout y resultado incierto; Expo mantiene su helper aparte.
- Firefox 149 pasó 31/31 comprobaciones del recorrido administrativo y la carga lista de `/report`; validó los estados recientes/atrasados/fallidos/en curso/desactivados/no disponibles, fechas, retención y vista móvil a 390 px. Helper web 4/4, build/typecheck web y GitHub Actions completo pasaron ([CI](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38972936006)). Capturas y resultado: [CP-105](evidencias/2026-10-16/backup-status-ui/admin-pagination.json). API sintética, no equivale a revisión en piloto.

## 2026-10-16 — Mostrar estado del respaldo al equipo administrativo (CP-104)

- El panel web informa si la programación está apagada, ejecutándose, reciente, atrasada o si falló el intento más reciente; muestra último intento, última copia exitosa, próxima ejecución y retención. Cuando está apagada, conserva la fecha de una copia anterior si la carpeta local es real y privada.
- La ruta es exclusiva de administradores y devuelve solo campos operativos permitidos, sin rutas locales, URI ni detalle interno de errores. Ocho suites unitarias backend pasaron; integración API 125/125 en Mongo temporal y build web aprobaron. GitHub Actions completo pasó para CP-104 ([ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38971653942)). Sigue pendiente la operación supervisada fuera del entorno local, copia externa y medición RPO/RTO en piloto.

## 2026-10-16 — Ampliar moderación a vistas locales múltiples (CP-103)

- El servidor analiza cada imagen en una vista general, cuatro cuadrantes y el centro; combina por clase la puntuación más alta y no guarda el reporte ni la evidencia si una vista detecta contenido restringido o no se puede validar. Las imágenes no salen del backend.
- Pasaron 16/16 pruebas de moderación y las siete suites unitarias backend. El modelo local aceptó un fixture gris sintético, devolvió las cinco clases en seis vistas y midió 7.246 ms en frío (incluye carga del modelo), 471/421 ms en caliente. [Evidencia](evidencias/2026-10-16/moderacion-multivista/resultado.json). GitHub Actions completo aprobó ([ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38970317929)). La precisión real sigue sin medirse.

## 2026-10-16 — Comprobar reportes con resultado incierto (CP-102)

- Web y Expo ofrecen comprobar si un reporte quedó guardado antes de reintentar. La API busca por la misma clave idempotente, solo en los reportes del ciudadano autenticado, y devuelve un recibo mínimo sin fotos ni clave.
- Si no hay coincidencia o falla la consulta, el formulario y la clave se conservan. API 123/123, recorrido Firefox 10/10, helper Expo 4/4, builds web y Expo iOS/Android y typecheck aprobaron; GitHub Actions completo pasó ([ejecución 38969209383](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38969209383)). Revisión en iPhone/Android sigue pendiente.

## 2026-10-16 — Confirmar reportes Expo sin esperar recargas (CP-101)

- Expo muestra la confirmación inmediatamente después de recibir un identificador persistido; refrescar la bandeja y los avisos ocurre en segundo plano. Un error o timeout conserva el borrador y su clave idempotente, y no repite la escritura automáticamente.
- Cuatro pruebas cubren respuesta confirmada, recarga colgada, fallo de red, respuesta sin identificador y reintento explícito con la misma clave. Typecheck, exportaciones Expo iOS/Android y GitHub Actions aprobaron ([CI CP-101](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38965939699)); revisión física del tiempo de espera/reintento sigue pendiente.

## 2026-10-16 — Filtros de período para administración Expo (CP-100)

- La bandeja y sus indicadores aplican el mismo rango inclusivo en la hora de Cochabamba. El período queda visible y se conserva entre estados y páginas; fechas inválidas no consultan ni sustituyen resultados.
- La interfaz ubica los campos en una sección plegable; cinco pruebas de rango/consulta móvil, tres de fechas en API, typecheck y exportaciones Expo iOS/Android pasaron localmente. GitHub Actions pasó todas las etapas ([CI CP-100](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38964351634)); prueba táctil en teléfono pendiente.

## 2026-10-16 — Verificar arranque local aislado (CP-99)

- El lanzador admite puertos y carpeta de estado configurables para probar el arranque en frío sin tocar la demo activa; rechaza puertos no válidos o repetidos.
- La prueba automatizada inicia MongoDB, API y web en una carpeta temporal, verifica permisos privados y HTTP 200, confirma que SIGTERM cierra solo los hijos propios y que un servicio ajeno continúa respondiendo. `.local` ajusta sus carpetas existentes a 0700 y protege la clave JWT existente con 0600; las rutas personalizadas con permisos abiertos o enlaces simbólicos se rechazan sin alterar el destino. Las 5 pruebas locales y GitHub Actions aprobaron (instalación, contratos, ciclo de vida, API, build web, pruebas/tipos y exportaciones Expo iOS/Android): [CI CP-99](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38963014055).
- Se agregó el criterio a la especificación, la prueba al workflow y las instrucciones para ejecución aislada.

## 2026-10-16 — Probar el respaldo programado contra Mongo temporal real (CP-98)

- La prueba de recuperación ya ejecuta el programador con MongoDB temporal, deja que produzca el EJSON y restaura ese mismo archivo en una base aislada. Comprueba pausa/reanudación del trabajador, permisos 0700/0600, historial, foto GridFS byte por byte, contraseña e índice geoespacial.
- La recuperación completó 4 colecciones y 4 documentos en 199 ms. Evidencia: [CP-98](evidencias/recuperacion-20261016T201719Z.json). GitHub Actions aprobó también todas las etapas de esta ampliación: [ejecución CP-98](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38961279909).

## 2026-10-16 — Programar respaldos locales con pausa coordinada (CP-97)

- La API de instancia única puede generar una copia EJSON local cada 24 horas, reintentar una hora después del fallo y conservar 30 días por defecto. La función está desactivada por defecto y solo acepta Mongo local `cochacity_demo`/`cochacity_test*`.
- Mientras copia, pausa el trabajador de avisos, rechaza nuevas escrituras HTTP con 503 reintentable y espera que terminen las ya iniciadas. El archivo se valida, publica atómicamente y conserva permisos privados; las copias vencidas propias se eliminan tras una copia nueva exitosa.
- Pasaron 18 pruebas específicas de respaldo/pausa, siete suites unitarias, integración API 115/115, cierre 29/29, GridFS, recuperación y persistencia tras reinicio. Evidencia reciente: [recuperación CP-97](evidencias/recuperacion-20261016T201041Z.json). No demuestra respaldo fuera del host, supervisión ni RPO/RTO del piloto.

## 2026-10-16 — Sincronizar permisos push al volver a la app (CP-96)

- Expo verifica el permiso del sistema al iniciar y cada vez que vuelve a primer plano. Si fue revocado, desactiva el token en el servidor y lo elimina del almacenamiento seguro tras confirmar; si la API falla, conserva el token para reintentar.
- Cuatro pruebas cubren permiso vigente, revocación, error de red y dispositivo sin token. Las suites móviles, typecheck y exportación iOS/Android aprobaron. La revocación desde Ajustes aún requiere recorrido físico; la entrega push real sigue pendiente de credenciales APNs/FCM.

## 2026-10-16 — Aplazar la conversión de fotos hasta el envío (CP-95)

- La selección en Expo ahora conserva la representación original (calidad 1, modo iOS `current`, sin Base64). La conversión a JPEG ocurre en el pipeline de envío; se aceptan fuentes HEIC/HEIF de iPhone y se mantiene el límite de 5 MB del adjunto.
- El origen estaba en la configuración anterior de calidad `0.6`: Expo iOS no podía usar su ruta rápida de copia y decodificaba/transcodificaba antes de devolver la foto. Ocho suites móviles (43 casos), typecheck y exportaciones Expo iOS/Android pasaron; [GitHub Actions](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38957497604) aprobó todas las etapas. La prueba real de cámara/galería sigue pendiente.

## 2026-10-16 — Evitar aperturas paralelas de cámara/galería (CP-94)

- Expo adquiere un bloqueo síncrono antes de abrir el selector nativo. Toques rápidos no abren una segunda cámara/galería mientras la primera está activa; al terminar o fallar, el bloqueo se libera.
- Todas las suites móviles, dos pruebas del bloqueo, typecheck y exportaciones Expo para iOS/Android pasaron; GitHub Actions aprobó las verificaciones completas en [CP-94](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38956072121). El usuario reportó que la selección de fotos congelaba la app: este cambio evita aperturas duplicadas, pero el caso de congelamiento original sigue pendiente de verificación física y no se declara resuelto.

## 2026-10-16 — Reversión de restauración interrumpida (CP-93)

- La restauración elimina las colecciones creadas por su intento si una inserción o creación de índice falla. Si la propia limpieza falla, identifica las colecciones y exige revisión manual antes de reintentar.
- Añadidas dos pruebas de error para reversión completa y fallo de limpieza. Pasaron las suites unitarias backend y la recuperación aislada restauró 4 colecciones/4 documentos, incluidos historial, fotografía byte por byte, credencial cifrada e índice geoespacial.
- Evidencia: [recuperación CP-93](evidencias/recuperacion-20261016T192823Z.json). No acredita ejecución diaria ni metas RPO/RTO del piloto.

## 2026-10-16 — Rechazar imágenes animadas y dimensiones extremas (CP-92)

- La API inspecciona los metadatos antes de cargar el clasificador, rechaza archivos animados o mayores de 100 megapíxeles y aplica el mismo límite al decodificador. Una imagen no admitida recibe un error recuperable 422 antes de GridFS o del historial; las fotos válidas siguen pasando por moderación.
- Pasaron 13 pruebas unitarias de moderación, la suite unitaria backend y la integración API completa (115/115) con Mongo temporal. GitHub Actions también aprobó la instalación limpia, pruebas, build web, typecheck y exportaciones Expo para iOS/Android en el commit CP-92. El modo sintético confirmó rechazo sin guardar reportes ni avances parciales. No se usó la foto privada del usuario ni se midió precisión; esa evaluación necesita un conjunto autorizado.

## 2026-10-16 — Reconocer servicios de demo ya activos (CP-91)

- `docs/start-local.cjs` ahora verifica MongoDB por su directorio persistente y valida la identidad de la API y la web antes de reutilizar servicios. Espera readiness en lugar de una pausa fija, no crea duplicados y solo termina procesos iniciados por su propia ejecución. Un puerto ajeno se reporta sin detenerlo ni conectar la demo a esos datos.
- Tres pruebas de los contratos del lanzador pasaron localmente y en GitHub Actions. La ejecución local reconoció y reutilizó MongoDB, API y Vite activos; web/API/Metro respondieron HTTP 200. No se probó la rama de arranque en frío porque ya había servicios activos. No se modificaron datos ni se cerraron servicios existentes.

## 2026-10-16 — Exportar Expo en el pipeline de integración (CP-90)

- El workflow de GitHub Actions ahora ejecuta ESLint web y exporta bundles Expo para iOS y Android después de las pruebas móviles y el typecheck. Un error de lint o una incompatibilidad con cualquiera de las plataformas hará fallar el job.
- Se documentaron criterios para el pipeline en `specs/features/verificacion-continua.md` antes de modificar el workflow.
- Se repitieron localmente todos los comandos de prueba/build del job con dependencias instaladas: unitarias backend/web/Expo, integración 113/113, cierre 29/29, GridFS, restauración, persistencia aislada, ESLint (0 errores y 6 avisos Fast Refresh), build web, typecheck y exportación Expo iOS/Android. Todo pasó. No se repitió `npm ci` desde cero. El proveedor push fue simulado; no se enviaron notificaciones.
- GitHub Actions completó correctamente el workflow del PR #1 el 16/10: instalación limpia desde lockfiles, suites backend/web/Expo, ESLint, build web, typecheck Expo y exportaciones iOS/Android. Esto confirma ejecución limpia/remota, no equivale a build instalable ni a prueba física.

## 2026-10-16 — Cierre HTTP de avisos y reintentos de recibos (CP-89)

- Se ejecutó la suite de cierre completa con MongoMemoryServer temporal: **29/29 comprobaciones aprobadas**. Incluye páginas de avisos fuera de rango, bandeja vacía, rechazo de parámetros inválidos y el flujo integrado de reintento/aceptación de recibos (CP-83/86).
- Se corrigió el fixture del ticket de recibo para poner `nextAttempt` dentro de la ventana de consulta antes de provocar el fallo del proveedor. La prueba ahora verifica el backoff persistido y el recibo positivo. El proveedor fue simulado; no se enviaron push reales.
- La suite unitaria del backend aprobó. Se registró la evidencia en `docs/TEST-MATRIX.md`, `specs/features/avisos.md`, `specs/backlog.md` y `specs/correspondencia-requisitos.md`. Las verificaciones en teléfono, sincronización visible y APNs/FCM siguen pendientes.

## 2026-10-14 — Evitar bloqueos al adjuntar fotos en Expo

- El usuario seguía reportando que toda la app se congelaba después de elegir una foto, pese a retirar la conversión Base64 del selector. La vista previa montaba directamente el archivo original, que puede tener muchos megapíxeles; además, la galería solicitaba descargar contenido de iCloud.
- Los adjuntos ahora se representan con fichas ligeras que permiten quitarlos sin decodificar la foto original en la pantalla. La galería ya no inicia descargas de red automáticamente; se mantiene el URI para convertir el archivo al enviar. La lectura local de cada archivo tiene un límite de 30 segundos y un mensaje que indica cómo resolver una foto que siga en iCloud.
- Se añadieron los criterios CP-68 y a la especificación de reportes. Typecheck, compilación Expo y prueba física quedan pendientes para la ronda final acordada; no se afirma que el congelamiento esté resuelto hasta probarlo en el teléfono.

## 2026-10-14 — Auditoría móvil local

- `npm audit --offline --prefix mobile` informó cero vulnerabilidades con la base de avisos npm disponible localmente. Se conserva Expo SDK 57 y no se modificaron dependencias. Una auditoría offline no ve avisos publicados después de la base local.

## 2026-10-14 — Flujo administrativo móvil

- Expo ya permite iniciar sesión como administrador. La pantalla carga indicadores reales, una bandeja de 20 casos por página y consulta por texto/estado desde los endpoints protegidos existentes.
- El detalle móvil muestra autor, fotos, ubicación e historial. La gestión permite asignar individualmente o por cuadrilla activa, cambiar prioridad, rechazar un caso pendiente, validar el cierre de un caso resuelto y buscar un caso principal paginado para declarar duplicados; las decisiones requieren motivo y usan la versión del caso.
- Se documentaron criterios antes del cambio en `specs/features/panel-administrativo.md`. La búsqueda avanzada por fechas y estadísticas por período siguen en el panel web.
- CP-67 queda pendiente: por solicitud del usuario, typecheck, exportación y recorrido se dejan para la ronda final de pruebas. No declarar esta función probada todavía.

## 2026-10-13 — Revisión ampliada de flujos

- Repetidas las 110 comprobaciones de API, 18 de cierre, suites unitarias, almacenamiento GridFS, vistas de 17 rutas/roles web a escritorio/móvil, bandejas técnico/administrativo y bundles de Expo para iOS/Android; aprobadas.
- La suite de cierre ahora activa el bypass de imágenes únicamente en su base temporal con variables de test requeridas; no cambia la moderación en entornos persistentes.
- CI ejecutará unitarias, cierre, GridFS e integración API junto a compilación web y tipos Expo. El cambio del workflow está listo localmente; falta observar el resultado remoto al hacer push.
- `npm audit` móvil quedó sin actualizar: esta sesión no resolvió `registry.npmjs.org`. No se aplicaron cambios de versiones sin auditoría.

## 2026-10-13 — Carrusel y recorrido web de reportes

- Se detectó que la regla responsive compartida hacía envolver las categorías del formulario en móvil; se forzó una fila desplazable de categorías sin overflow de pantalla.
- Se añadió `docs/verify-report-flow.mjs`: build de producción más API sintética prueban carga, validación, foto, ubicación, espera, envío duplicado, éxito sin ID, rechazo y reintento. Siete comprobaciones pasaron; evaluación física Expo continúa pendiente.

## 2026-10-13 — Regla de regresión para desnudez probable

- El reporte del usuario evidenció que el filtro anterior aceptó una imagen que debía bloquear. La causa era que solo se consideraban `Porn` y `Hentai`; la clase `Sexy` se dejaba pasar.
- La API ahora rechaza `Sexy` desde 0,35, configurable con `IMAGE_MODERATION_SEXY_THRESHOLD`, tanto para reportes como para evidencia técnica. Se añadieron pruebas de umbral y de rechazo antes de persistir.
- No se abrió ni guardó la imagen reportada. Las pruebas nuevas usan predicciones e imágenes sintéticas; queda pendiente probar esta versión en la instancia Expo/API activa y evaluar falsos positivos/negativos con un conjunto autorizado.

## 2026-10-13 — Moderación local de fotografías

- La API ejecuta NSFWJS en el servidor antes de guardar fotos de reportes o evidencia técnica. Clases Porn/Hentai con puntuación desde 0,70 se rechazan; resultados inciertos desde 0,45 también se rechazan para evitar aprobar casos dudosos. No se envían imágenes a un proveedor externo.
- Si el analizador falla, la API responde con un error recuperable 503; el contenido rechazado responde 422. Ambos casos ocurren antes de GridFS y antes de modificar un reporte.
- Sharp decodifica PNG/JPEG/WebP y TensorFlow.js ejecuta el modelo local. Se añadieron pruebas sintéticas y CP-66. Se actualizaron dependencias transitivas de extracción/parsing; `npm audit` queda en cero vulnerabilidades. La clasificación automática puede fallar; falta evaluación con un conjunto de fotos autorizadas y prueba física en Expo.

## 2026-10-13 — Selección de fotos Expo sin Base64 inmediato

- La selección ya no solicita ni crea la cadena Base64 del archivo. El formulario guarda el URI local y presenta esa imagen como miniatura; convierte una foto por vez solo al enviar reporte/evidencia y valida el tamaño antes de llamar a la API.
- Typecheck y exportación Expo para iOS/Android aprobados; falta que el usuario repita cámara, galería y envío en iPhone. La corrección previa no se considera confirmada en dispositivo.

## 2026-10-12

- Se preparó el Word integrado como avance hasta el capítulo IV para la entrega de las 13:00. Se incorporó evidencia técnica real, se revisaron resumen y conclusiones y se alinearon límites de formulario y mapa.
- Se mantuvo el método pragmático y se verificaron 209 entradas de índices en 103 páginas, conservando estilos, figuras, tablas y ecuaciones. [Revisión](documentos/REVISION-ENTREGA-2026-10-12.md).
- El usuario fijó el 9 de noviembre de 2026 como fecha objetivo para terminar el software; las pruebas externas pendientes permanecen abiertas.

## 2026-10-11

- Se actualizó el documento principal con la marca cochaYA! y el vocabulario indicado por el docente, incluyendo índices y cinco imágenes.
- Se revisó el capítulo IV por método pragmático y se verificaron fórmulas, presupuesto y sensibilidad.
- El render mantiene 101 páginas; las 209 entradas de índices coinciden con sus destinos. Ver [revisión documental](documentos/REVISION-ENTREGA-2026-10-11.md).

## 2026-10-09

- Se limitó Leaflet y el registro de incidencias a la cobertura urbana de demostración de Cochabamba en web, Expo y API.
- Se retiró de la interfaz el término que el usuario no desea; se mantienen seguimiento e historial.
- API y web verificadas; 86 pruebas de integración, build web y exportación Android/iOS aprobados.
- El usuario confirmó cuatro marcadores y límite de zoom en iPhone 17.
- Se inició el flujo de especificaciones, contexto portable y skill del proyecto para continuar en Git y otras IA.
- Se creó el repositorio privado `Rodri-Paredes/cochaYa` y se preparó el primer commit de código, documentos y evidencias.
- Se añadió una verificación automática en GitHub para pruebas de API, compilación web y tipos del cliente móvil.
- Tras la prueba de reporte en iPhone, el usuario fijó un mínimo de 10 caracteres tanto para título como descripción; web, móvil y API aplican la misma regla.

## 2026-10-08

- Se restauró la landing React, se consolidó el nombre cochaYa! y se incorporó el mapa Leaflet público con cuatro reportes sintéticos.
- Se rediseñó la interfaz móvil y se actualizó Expo a SDK 57.

Las evidencias y pendientes detallados viven en [TEST-MATRIX.md](TEST-MATRIX.md) y [ESTADO-ENTREGA.md](ESTADO-ENTREGA.md).

## 2026-10-12 — Panel administrativo paginado

- Consulta de 20 resúmenes por página; búsqueda con espera de 300 ms, filtros en servidor y métricas globales coherentes. Errores y resultados vacíos diferenciados.
- Detalle independiente del listado y enlaces desde avisos; respuestas atrasadas no reemplazan la selección reciente. Guardado bloquea envíos simultáneos y actualiza la consulta.
- Búsqueda paginada de casos principales, independiente del listado. Lista desplazable y filtros más altos; casos finalizados sin formulario de gestión.
- Nueva especificación y prueba Firefox reproducible con API sintética; integración API ampliada de 93 a 103 comprobaciones. Pruebas físicas siguen pendientes.

### Carga de pantallas web

- Rutas con importación diferida y estado de carga accesible; recuperación por recarga ante fallos de pantalla.
- Entrada JavaScript de ~637 KB a ~255 KB sin gzip; fragmentos de pantallas separados. No se atribuye una mejora de tiempo sin medirla en red.
- Smoke de producción en Firefox: landing sin paneles restringidos, login, protección de administración, bloqueo de fragmento y recuperación. CP-40 repetido tras el cambio.

## 2026-10-12 — Rediseño del panel técnico

- Skill frontend-design instalada desde anthropics/skills; dirección de diseño documentada en la especificación.
- Bandeja de tareas con navegación azul, filtros de pendientes/en curso/terminadas, búsqueda, prioridad y selección visible. Ficha con ubicación, fotos, intervención e historial.
- Borradores por tarea durante la sesión del panel, eliminación de evidencia antes de envío, bloqueo durante guardado/lectura de archivos y protección de respuestas atrasadas. Formulario oculto tras resolver.
- Prueba Firefox con API simulada y capturas escritorio/móvil; no se modificó Expo. Ver CP-43.

## 2026-10-12 — Tema web compartido

- AppShell único para ciudadano, técnico y administrador: marca, navegación por rol, enlaces activos y menú móvil. Se retiraron las estructuras de navegación duplicadas.
- Tema común para superficies, campos, botones, foco y tipografía; acciones azules y colores semánticos para estados. Avisos, perfil y registro rediseñados; controles y enlaces alineados en el resto de rutas.
- Mapa ciudadano con altura explícita y alerta condicional; revisión de escritorio y móvil en todas las rutas.
- Especificación y prueba `verify-shared-theme.mjs` con API sintética. Este cambio no modifica el cliente Expo.

## 2026-10-12 — Iconografía sobria

- Se reemplazaron emojis visibles en acceso, formulario de reportes, mapas y textos de demostración por iconos Lucide o marcadores SVG lineales.
- La auditoría de fuentes móviles no encontró emojis; el alcance implementado es la web.

## 2026-10-12 — Reporte web alineado con Expo

- El formulario web adopta el flujo visual móvil: introducción breve, pasos numerados y tarjetas apiladas en una sola columna. Se conservan todos los campos, el mapa, las fotos, la vista previa y las validaciones.

## 2026-10-12 — Lenguaje visual común web/Expo

- Se alinearon los tokens globales de la web con la paleta Expo: azul, marino, fondo claro, texto, secundarios y bordes. La navegación web ahora usa superficies claras y estados activos azules suaves.
- Expo ya utiliza esos tokens y Lucide Native; se mantiene como referencia visual y no requirió cambios funcionales.

## 2026-10-12 — Dashboard ciudadano

- El resumen repetido de seis estados se cambió por tres indicadores (reportes, en atención y finalizados), una acción principal, accesos recientes de seguimiento y una entrada visual al mapa.
- Se añadieron estados de carga/error con reintento y diseño responsive; las consultas y enlaces existentes se conservan.

## 2026-10-12 — Carrusel de categorías móvil

- En “Nuevo reporte”, las categorías ahora se deslizan horizontalmente en web móvil y Expo, con una tarjeta siguiente visible en web y estado de selección accesible. En pantallas web mayores permanecen como cuadrícula.

## 2026-10-12 — Conexión Expo Go

- Se corrigió la URL de la API usada por Metro después de que la IP Wi-Fi del equipo cambiara. Metro se reinició en modo Expo Go para mostrar un QR nuevo; queda pendiente volver a abrirlo desde el iPhone.

## 2026-10-12 — Modales de carga y confirmación de reporte

- Web muestra carga modal al consultar categorías y enviar una incidencia; el envío queda bloqueado mientras responde el servidor.
- Web y Expo presentan una confirmación breve con acciones para consultar reportes o crear otro. Se quitaron el identificador largo y las coordenadas del éxito.
- Expo usa un modal de espera común para las operaciones bloqueantes. Build y validación manual están registrados en CP-51.
- Se reactivaron MongoDB, API y Vite, y se reinició Expo Go con la API por IP LAN `192.168.1.16`; el QR queda visible en la terminal para probarlo en iPhone.

## 2026-10-13 — Estados de espera en paneles web

- Se añadió un modal común, accesible y bloqueante para acciones iniciadas por el usuario en acceso, registro, reporte, técnico, administración, catálogos, perfil y avisos. Las búsquedas y consultas de fondo conservan sus estados dentro de la pantalla.
- Se registran acciones concretas como “Iniciando atención”, “Resolviendo tarea”, “Actualizando catálogos” y “Marcando aviso como leído”.
- Firefox con una API sintética verificó una respuesta demorada, resistencia a Escape, cierre al resolver y navegación en 17 rutas a dos anchos: 21 comprobaciones aprobadas. Se corrigió el control de tema, que aún esperaba una barra lateral oscura. Build web aprobado; pruebas visuales finales del usuario y del teléfono pendientes.

## 2026-10-13 — Vistas técnica y administrativa más claras

- Panel técnico: filtros y resumen más compactos; ubicación y acción de intervención al frente; descripción, fotos y actividad se consultan bajo demanda.
- Panel administrativo: resumen de cinco estados más compacto, filtros avanzados, mapa, descripción/fotos e historial plegables. En la gestión del caso, motivo y decisión siguen visibles; asignación/prioridad y búsqueda de duplicados se despliegan al necesitarlos y resumen los valores actuales.
- En 390 px las cinco métricas se acomodan en dos filas sin recorte; la ficha del caso, la bandeja y sus filtros conservan el acceso. No se retiraron acciones ni reglas de negocio.
- Firefox con API sintética aprobó 17 comprobaciones técnicas y 21 administrativas; build web y revisión de whitespace aprobados. La evaluación con el usuario y la prueba nativa del teléfono siguen pendientes.

## 2026-10-13 — Renovación de la landing pública

- Se reemplazó la portada genérica de degradados, tarjetas y cifras de relleno por una presentación editorial de cochaYa!: navegación corta, mensaje directo, mapa Leaflet público como pieza central, categorías vigentes y tres pasos reales.
- Se retiraron conteos de incidencias ficticios y afirmaciones institucionales no comprobadas. Se conservan las rutas de acceso/registro, el aviso académico y los límites/datos sintéticos del mapa.
- Firefox con API sintética aprobó ocho comprobaciones a 1366/390 px, incluyendo foco visible y mensaje ante fallo de mapa; sin desbordamiento ni errores JS. Build y ESLint dirigido aprobados; revisión visual de usuario/dispositivo pendiente.

## 2026-10-13 — Acceso con la paleta compartida

- Se rediseñaron inicio de sesión y registro para que compartan marca, colores globales, tipografía, navegación y campos con la portada. El inicio conserva la selección/autorrelleno de perfiles de demostración, el control de contraseña y los mensajes de error; registro mantiene sus validaciones.
- El tema global ahora es la fuente de tokens web y landing los consume directamente, en línea con los valores centrales de Expo. Build y ESLint dirigidos aprobaron. La repetición de Firefox en CP-44 verificó login y registro a 1366/390 px y confirmó sus controles y navegación.

## 2026-10-13 — Auditoría integral de flujos

- Se repitieron las suites de API (103 integración, 18 cierre, 1 unitaria y GridFS), las rutas web (23 tema/rutas, 17 técnico, 21 administración, 8 landing y 5 carga/recuperación) y las compilaciones web/Expo. Todas aprobaron.
- El lint completo quedó con cero errores; quedan advertencias Fast Refresh en componentes existentes. No se declara cobertura del 100%: siguen pendientes dispositivos físicos, push real, instaladores, evaluación con participantes, respaldo programado y operación piloto. Ver CP-56.

## 2026-10-13 — Protección de respuestas en Mis reportes

- La lista y los detalles ahora ignoran respuestas antiguas, detienen el sondeo cuando la pestaña está oculta y validan los enlaces directos contra la lista autorizada antes de consultar el detalle.
- Los errores conservan la última lista válida y permiten reintentar; un detalle previo no se presenta como si fuera el recién seleccionado. Se retiraron las dependencias omitidas de los efectos y se movieron tipos y etiquetas a un módulo compartido.
- Firefox verificó carreras de detalle, enlace fuera de lista, fallos y reintentos de lista/detalle, 29 comprobaciones totales y cero errores JS. Build y lint web aprobaron; quedan seis advertencias Fast Refresh no relacionadas.

## 2026-10-13 — Contenido de landing alineado en Expo

- La portada nativa comparte con la web el titular, explicación, categorías, pasos reales y aviso académico, con composición y controles propios de móvil. El mapa Leaflet y la cobertura de Cochabamba se mantienen.
- Se verificó typecheck, exportación Android/iOS y contenido del bundle servido por Metro. Los reportes privados siguen disponibles al iniciar sesión; falta revisar visualmente el cambio y completar un reporte en el iPhone.

## 2026-10-13 — Tarjetas de tareas técnicas en Expo

- “Asignadas” y “En atención” ahora responden al toque y muestran su selección. “En atención” filtra a tareas en curso; “Asignadas” restablece la lista completa.
- El mapa y el listado usan el mismo filtro. Si todavía no hay tareas en curso, aparece un estado vacío con acceso directo para volver a todas las tareas.
- Se añadieron los criterios móviles a la especificación del panel técnico. Typecheck y exportaciones iOS/Android aprobados; Metro/API/web responden para probarlo. Queda la comprobación tocando las tarjetas en iPhone/Android.

## 2026-10-13 — Paridad de tareas y perfil en Expo

- El técnico ahora tiene búsqueda por título/categoría, filtros de pendientes/en curso/terminadas/todas, prioridades por tarea y borradores de intervención aislados por incidencia. Las evidencias de intervención admiten hasta tres fotos, se pueden quitar y sobreviven al cambio de tarea o a fallos del guardado.
- Mis reportes en Expo ahora permite buscar y filtrar todos los estados disponibles; el mapa y las tarjetas se actualizan con la misma consulta local.
- Se añadió Perfil para ciudadano y técnico: editar nombre, consultar correo/rol y cambiar contraseña con la actual. El correo/rol no se editan y la contraseña nunca se copia a la sesión guardada.
- “Avisos nuevos” abre Avisos. Los controles de búsqueda/estado aparecen antes del mapa para llegar pronto a la bandeja.
- Typecheck y exportaciones iOS/Android aprobados. Probar en teléfonos cámara/galería, filtros, guardado/reintento, sesión de perfil y cambios de cuenta sigue pendiente.

## 2026-10-13 — Varias fotos en reportes Expo

- El reporte móvil ahora permite adjuntar hasta tres fotos desde galería en una selección, o sumar imágenes una por una desde cámara. Cada imagen se optimiza y conserva el máximo de 5 MB.
- Se muestran miniaturas horizontales con control para retirar cada imagen; el envío transmite todas en `images` y el límite se refleja en el formulario. Un fallo deja los datos seleccionados para reintentar.
- Typecheck y exportaciones Android/iOS aprobados; falta probar la interacción de cámara/galería y el envío en un teléfono.

## 2026-10-13 — Recuperación al preparar fotos en Expo

- Cámara y galería se abren sin un modal de React Native por encima, que podía impedir la presentación del selector nativo. Al volver, aparece el modal de preparación con progreso por foto.
- La galería puede descargar fotos que no estén guardadas localmente en iCloud.
- Las imágenes se preparan de una en una con la API contextual vigente de ImageManipulator. Si una operación de compresión se detiene, el modal se cierra con error recuperable en 60 segundos y conserva el formulario.
- Typecheck y exportación Android/iOS aprobaron. Metro sirve este cambio; la reproducción en el iPhone sigue pendiente.

## 2026-10-13 — Ruta de fotos sin compresión nativa en Expo

- La prueba del usuario confirmó que el flujo anterior todavía bloqueaba la app al volver de cámara o galería. Se retiró la segunda decodificación/compresión nativa con ImageManipulator, que era común a ambos caminos.
- Cada apertura devuelve una imagen Base64 de calidad reducida desde Expo ImagePicker; se valida el tope de 5 MB y la galería se puede abrir varias veces para adjuntar hasta tres imágenes en total.
- Typecheck y exportación Android/iOS aprobaron. Falta verificar que cámara y galería respondan sin congelar la app en iPhone.

## 2026-10-15 — Lectura masiva de avisos

- Se añadió una acción protegida para marcar como leídos todos los avisos pendientes de la cuenta autenticada, junto con un control visible en Expo cuando hay avisos nuevos.
- Las respuestas atrasadas de recargas ya no reemplazan una página de avisos solicitada después.
- Criterios en `specs/features/avisos.md`; CP-70 queda pendiente para la ronda final de API/Expo. No se ejecutaron pruebas ni compilaciones.

## 2026-10-15 — Recepción y apertura desde push

- Expo presenta avisos push en primer plano, refresca la bandeja al recibir uno y procesa el toque al iniciar o volver a la app. Tras cargar el detalle autorizado, marca leído el aviso relacionado.
- El lanzador local acepta `PUSH_ENABLED=true` explícito y mantiene el envío apagado por defecto. Se documentaron EAS/APNs/FCM en `docs/PUSH-SETUP.md`.
- No se generó build ni se ejecutaron pruebas. El ID EAS, la firma APNs/FCM y la instalación física requieren configuración en las cuentas del usuario; CP-71 sigue pendiente de verificación real.

## 2026-10-16 — Filtros y lectura masiva de avisos en web

- Web y Expo permiten alternar entre todos los avisos y los no leídos; web incorpora además la acción de lectura masiva que ya ofrecían API y Expo.
- El contador sigue reflejando avisos sin leer globales aunque se aplique el filtro. Las recargas web descartan respuestas anteriores.
- CP-70/72 quedan pendientes de verificación final. No se ejecutaron pruebas ni compilaciones, según el orden acordado.
- Push real queda explícitamente pendiente de configuración externa APNs/FCM; el proyecto EAS ya está enlazado.

## 2026-10-16 — Apertura autorizada desde avisos web

- Al abrir una incidencia desde la bandeja, web consulta primero el detalle con los permisos del usuario. Solo después intenta marcar el aviso como leído y navega al caso.
- Si la consulta del detalle falla, mantiene la bandeja abierta y deja el aviso sin leer. CP-73 queda para la verificación final; no se ejecutaron pruebas ni compilaciones.

## 2026-10-16 — Proyecto EAS enlazado

- Se inició sesión con la cuenta Expo `rodriparedes`, se creó `@rodriparedes/cochacity-demo` y se verificó con `eas project:info`.
- Se guardó el ID público `c41242a1-1d48-4bef-a07c-19f5d61f5011` y el propietario en `mobile/app.config.js`; no se guardaron tokens ni claves.
- La CLI no escribe automáticamente proyectos en `app.config.js` dinámicos; el vínculo se terminó manualmente. APNs/FCM, builds e instalación siguen pendientes.

## 2026-10-16 — Revisión de requisitos de la tesis

- Se extrajeron del documento integrado los ocho RF y siete RNF del capítulo II y se creó una matriz requisito-código-evidencia con estados honestos de cierre.
- Se corrigió en el estado de entrega la referencia histórica a RN-01–RN-10; la tabla de la tesis define RNF-01–RNF-07.
- La matriz identifica faltantes de evidencia para foto Expo, medición sostenida, dispositivos, HTTPS de piloto, participantes y respaldos operativos. No se ejecutaron pruebas ni compilaciones.
- La documentación oficial de Expo SDK 57 confirma que `shouldDownloadFromNetwork` solo aplica a iOS y tiene valor predeterminado falso; el selector móvil ahora lo fija explícitamente en falso para mantener el criterio estable. [Expo ImagePicker SDK 57](https://docs.expo.dev/versions/v57.0.0/sdk/imagepicker/). La corrección continúa pendiente de verificación en iPhone.

## 2026-10-16 — No confirmar reportes sin respuesta válida

- Web y Expo rechazan respuestas API 2xx vacías/ilegibles y los formularios de reporte requieren el código de incidencia antes de mostrar éxito.
- Ante falta de confirmación, se conservan el borrador y la clave idempotente para consultar/reintentar; se añadió el criterio 20 y CP-74.
- No se ejecutaron pruebas ni compilaciones, según el orden acordado. La simulación de respuesta truncada/vacía y la reconexión quedan pendientes para la ronda final.

## 2026-10-16 — Validar sesiones recibidas por web y Expo

- Antes de persistir login/registro, ambos clientes exigen una respuesta con identidad, nombre, correo, token y rol válido. Una renovación exitosa sin token se toma como sesión vencida.
- Se añadió el criterio al documento de cuenta y CP-75 para simular payloads incompletos/rol inválido. Pruebas y compilaciones quedan pendientes para la ronda final.

## 2026-10-16 — Corregir candidatos de duplicidad en Expo

- Los filtros “Recibidos” y “En proceso” consultan al cambiar; la API excluye el caso actual antes de paginar/calcular el total y limita esta opción a administración.
- Paginar conserva el candidato elegido; cambiar estado o ejecutar una búsqueda nueva lo limpia. Se agregaron casos de integración CP-76, aprobados en la ejecución posterior de 113 comprobaciones.

## 2026-10-16 — Revisión estática del acceso a fotografías

- Se confirmó en rutas/controladores que no existe descarga pública o independiente de archivos; la API verifica acceso a la incidencia antes de devolver fotos e historial desde GridFS.
- La prueba negativa por cuenta/rol y HTTPS de piloto permanecen pendientes (CP-77). No se ejecutaron pruebas.

## 2026-10-16 — Preparar medición sostenida RNF-01

- Se reemplazó el benchmark de 300 solicitudes por un ejecutor configurable que aplica 2 minutos de calentamiento y 10 minutos de medición por escenario, con 30 usuarios y 10.000 registros sintéticos.
- Registra errores, p95, máximo, entorno y cumplimiento del protocolo; escribe un JSON único y conserva la evidencia del 7/10. La corrida completa pasó el 16/10: listado p95 314 ms, proximidad HTTP 82 ms, consulta geoespacial directa 29 ms; 0 errores con 30 usuarios/10.000 registros. Evidencia: `docs/evidencias/rendimiento-20261016T165809Z.json`.

## 2026-10-16 — Recuperar edición móvil tras conflicto

- El detalle Expo ahora tiene una acción visible “Actualizar caso”. Si otro usuario cambió la incidencia, se puede cargar la versión vigente sin salir de la vista; los borradores técnicos por caso se mantienen.
- Criterio añadido para los paneles técnico/administrativo y CP-78 pendiente de probar conflicto, conservación del borrador y reintento. No se ejecutaron compilaciones ni pruebas.

## 2026-10-16 — Mostrar fallos de sincronización de avisos Expo

- Si falla el sondeo automático mientras Avisos está abierto, se conserva la última bandeja/contador y aparece un mensaje con acción de reintento; una respuesta correcta limpia el aviso.
- Criterio actualizado en `specs/features/avisos.md`; CP-79 pendiente de simular caída/recuperación. No se ejecutaron compilaciones ni pruebas.

## 2026-10-16 — Integración API tras corrección de duplicados

- `npm run test:integration --prefix backend` aprobó 113 comprobaciones en MongoDB temporal aislado. Incluye tres casos nuevos de CP-76: exclusión antes del conteo, denegación a ciudadano e identificador inválido.
- Las pruebas unitarias también aprobaron (filtros y moderación). La interacción Expo, web/build y las demás suites siguen pendientes; la ronda final continúa.

## 2026-10-16 — Conservar evidencia previa de recuperación

- La suite de restauración ahora genera un nombre único por ejecución y falla si el artefacto ya existe, en vez de reemplazar `recuperacion-2026-10-07.json`.
- Se documentaron límites del runner local y la diferencia entre restauración temporal y el requisito operativo diario de RNF-07. La suite aún está pendiente de repetirse en esta ronda.

## 2026-10-16 — Validar sesión restaurada y permitir cerrar cuenta sin red

- Web y Expo validan la sesión guardada antes de abrir las vistas autenticadas y eliminan los datos incompletos o corruptos.
- Web y Expo limpian las credenciales locales al cerrar sesión aunque falle la API; Expo informa si no se confirmó la revocación remota o la desactivación de push.
- Se añadió el criterio CP-80 y una regresión web con API simulada. Pruebas y builds están pendientes de ejecutarse.

## 2026-10-16 — Aprobar medición sostenida RNF-01 en entorno local

- CP-33 completó 2 minutos de calentamiento y 10 minutos de medición para cada uno de tres escenarios, con 30 usuarios y 10.000 registros sin fotos.
- p95: listado 314 ms, proximidad HTTP 82 ms, consulta geoespacial directa 29 ms; cero errores. Cumple los umbrales en el equipo local medido; repetir si la infraestructura piloto cambia.
- Evidencia completa: `docs/evidencias/rendimiento-20261016T165809Z.json`.

## 2026-10-16 — Regresión final de autenticación, avisos y permisos de archivos

- API aprobó 113 comprobaciones (incluye denegación de adjuntos e historial para sesión ausente, otra cuenta y técnico no asignado); cierre aprobó 22; unitarias y GridFS aprobaron.
- Firefox aprobó 41 comprobaciones y 34 capturas en la repetición aislada, con cero errores JS. Incluye sesiones incompletas, registro inválido y salida local ante API 503. Una ejecución concurrente previa tuvo dos fallos transitorios al cargar Lucide; la repetición aislada pasó.
- También pasaron de nuevo las regresiones Firefox de formulario/reintento (8), administración (21), técnico (17), landing (8) y carga/recuperación de rutas (5).
- La suite del contrato de sesión móvil, typecheck Expo, exportación Android/iOS y build web aprobaron. Recorridos físicos y servicios externos permanecen pendientes.
- CI ahora incluye integración API, cierre, GridFS, recuperación y persistencia aislada, además de contrato de sesión y build/tipos de clientes; falta confirmar la ejecución remota en GitHub.

## 2026-10-16 — Conciliar pendientes con la evidencia final

- Se actualizó `specs/backlog.md` para distinguir lo ya probado en API/web/automatización de lo que necesita dispositivo o infraestructura. CP-70/72, CP-74/75/77 y CP-80 tienen evidencia automatizada; CP-79 y administración/reporte Expo aún esperan recorrido físico.
- Se corrigieron las notas de avisos y cuenta para reflejar el estado real de Expo: sondeo con retención de datos y reintento implementados, y validación de sesión aprobada en pruebas automatizadas.
- Al intentar recuperar el entorno local, MongoDB fue bloqueado por `set_option: Operation not permitted` al abrir el servicio. Se detuvo el arranque antes de iniciar API/web; no se tocó ni sustituyó la base persistente. La causa apunta a restricción del runner, no a una prueba de la aplicación.

## 2026-10-16 — Reducir memoria al preparar adjuntos Expo

- La app ya no codifica fotos originales completas al preparar el envío. Obtiene dimensiones, reduce imágenes de más de 1600/1200 px de lado en dos intentos de compresión JPEG, procesa cada archivo por turno, comprueba el límite de 5 MB y limpia los resultados temporales.
- Si la lectura o preparación falla o supera el tiempo límite, el error indica reintentar/quitar el adjunto y mantiene los URI del borrador. La especificación y CP-68 detallan las pruebas físicas pendientes.
- `npm run typecheck --prefix mobile` aprobó. `npm run build --prefix mobile` exportó bundles iOS y Android de 4,1 MB cada uno. No equivale a prueba con fotos en teléfono; el entorno local web/API no se pudo iniciar porque MongoDB recibió `Operation not permitted` al abrir su socket.
- La selección de perfil de compresión se aisló en `mobile/imageUploadPipeline.cjs`; seis pruebas Node cubren proporción, no ampliación, perfil alternativo, orden de limpieza, errores y protección de la URI original. La CI incluye esta suite junto al contrato de sesión y el typecheck Expo.
- Los comandos móviles ejecutan directamente los archivos de prueba: `node --test` contabilizaba cada archivo como un solo caso y ocultaba sus subpruebas en el resumen. Ahora el registro muestra seis casos del pipeline y once del contrato de sesión.

## 2026-10-16 — Verificar apertura de incidencia desde aviso web

- Firefox/API sintética probó respuestas 403 y 503 al consultar el detalle desde un aviso: no se envía lectura, el aviso permanece sin leer y se puede reintentar. Al responder el detalle, el caso abre y recién después se marca leído.
- CP-73 quedó verificado dentro de la regresión CP-44, que ahora registra 43 comprobaciones, 34 capturas y cero errores JavaScript. El ejecutor conserva las evidencias previas y escribe esta corrida en `docs/evidencias/2026-10-16T172255758Z/tema/`.
- No se alteró la API real ni se usaron cuentas o incidencias de personas.

## 2026-10-16 — Reintento de apertura de avisos push en Expo

- Una falla al cargar el detalle o marcar leído ya no deja la respuesta push bloqueada como procesada. Se puede tocar nuevamente para reintentar; una selección que quedó obsoleta tampoco marca el aviso.
- Cuatro pruebas aisladas confirmaron orden detalle→lectura, deduplicación tras éxito y reintento ante fallos. Pasaron además las pruebas móviles existentes, el typecheck y la exportación Expo Android/iOS; CP-71 mantiene pendiente la entrega push real por credenciales y dispositivo.
- La regresión web CP-44 no se pudo repetir en este entorno: la apertura del servidor local quedó bloqueada por la restricción de red, por lo que no se registró un nuevo resultado Firefox.
- En el selector Expo de duplicados, cambiar de caso o categoría ahora reinicia el componente y descarta los candidatos que pertenecían a la consulta anterior (CP-76).

## 2026-10-16 — Mantener la paginación de avisos dentro del rango

- Si una lectura individual o masiva reduce el total de avisos y la página solicitada deja de existir, Expo vuelve a consultar la última página válida; si ya no quedan elementos, regresa a la primera.
- Tres pruebas de la regla de paginación, cuatro de apertura/reintento push, 11 de sesión y seis de fotos pasaron. Typecheck y exportaciones Expo para iOS/Android también pasaron. El recorrido físico de lectura y sincronización continúa pendiente.

## 2026-10-16 — Evitar asignaciones repetidas en administración Expo

- La edición administrativa ahora envía solo la prioridad o asignación que realmente cambió, evitando que una prioridad sola cree un evento duplicado de asignación en el historial.
- Al actualizar un caso tras un conflicto, Expo adopta la versión del servidor, conserva la intención de los campos modificados y refresca los que no cambiaron. Seis pruebas aisladas pasaron; typecheck y exportaciones iOS/Android aprobaron. El conflicto concurrente real aún requiere dos sesiones/dispositivo.

## 2026-10-16 — Mantener páginas válidas en avisos web

- Tras marcar avisos como leídos, la web detecta si la página actual desapareció y consulta la última página válida antes de mostrar los resultados actualizados.
- Tres pruebas del helper de paginación, ESLint dirigido y `npm run build --prefix project` aprobaron. La ejecución Firefox/API sintética del caso visual tras reducir la bandeja sigue pendiente porque el entorno no pudo abrir el servidor local.

## 2026-10-16 — Reintentar lectura fallida al abrir un aviso web

- La web consulta primero el detalle autorizado, luego intenta marcar leído y navega al caso solo si ambos pasos concluyen. Si falla la lectura, permanece en Avisos, deja el aviso sin leer y muestra el error para volver a intentar.
- Tres pruebas aisladas confirmaron el orden y que fallar detalle o lectura no navega. ESLint dirigido y build web aprobaron; queda repetir el 503 de lectura con Firefox/API sintética.


## 2026-10-16 — Evitar lecturas desde detalles obsoletos en Expo

- La bandeja Expo y las notificaciones push comparten ahora el control que carga el detalle autorizado antes de marcar el aviso como leído. Si el usuario abre otro caso y la primera consulta queda obsoleta, el aviso no se marca.
- Cinco pruebas de apertura cubrieron deduplicación, reintentos por fallos y detalle obsoleto. Pasaron las suites móviles, el typecheck y la exportación Android/iOS. Las pruebas en teléfono y la entrega push real siguen pendientes.


## 2026-10-16 — Rechazar respuestas incompletas del clasificador de imágenes

- La API ahora requiere las cinco clases esperadas de NSFWJS una vez cada una y probabilidades numéricas dentro de 0–1. Una respuesta incompleta, duplicada, desconocida o fuera de rango falla de forma segura y no aprueba la foto.
- Se añadieron casos sintéticos para estas respuestas; los nueve casos unitarios de moderación y la suite unitaria del backend aprobaron. Se intentó repetir la integración API después de este cambio, pero el entorno bloqueó la apertura de sockets (EPERM) antes del arranque; no se ejecutaron sus aserciones. La precisión visual y la validación en teléfono siguen pendientes.


## 2026-10-16 — Rechazar detalle vacío al abrir un aviso web

- La web ahora exige que el detalle del caso incluya un identificador antes de marcar el aviso como leído o navegar. Una respuesta vacía o incompleta deja el aviso disponible y muestra un error para reintentar.
- Cuatro pruebas aisladas cubren orden de operaciones, errores del detalle/lectura y respuesta sin `_id`; los tres casos del helper de paginación también aprobaron. El build web pasó. La respuesta incompleta aún no se recorrió con Firefox/API sintética; el escenario 503 al marcar leído también sigue pendiente allí.


## 2026-10-16 — Confirmar identidad del caso al abrir avisos

- Web y Expo comparan el `_id` del detalle autorizado con el caso asociado al aviso antes de cambiar su lectura. Respuestas vacías, incompletas o correspondientes a otro caso no marcan el aviso ni abren una incidencia distinta.
- Las cuatro pruebas web y las seis pruebas Expo de apertura pasaron; también aprobaron el build web, el typecheck móvil y la exportación Android/iOS. El recorrido Firefox/API sintética con respuesta falsa y el recorrido físico siguen pendientes.

## 2026-10-16 — Validar respuestas de la bandeja Expo

- Expo valida la estructura de la bandeja y los campos de cada aviso antes de reemplazar el estado visible. Una respuesta 2xx vacía o incompleta conserva los avisos anteriores y presenta un error con reintento.
- Cinco pruebas de avisos y 29 de las otras suites móviles pasaron; typecheck y exportaciones Expo iOS/Android aprobaron. La comprobación del estado visible sigue pendiente en teléfono.

## 2026-10-16 — Aclarar escrituras con respuesta tardía

- Web y Expo ya limitaban las solicitudes; ahora distinguen el tiempo agotado de una escritura del fallo de conexión. El mensaje explica que el servidor pudo recibir el cambio y pide consultar el estado antes de repetir. Las consultas agotadas permiten reintentar.
- Tres pruebas por cliente, build web, typecheck móvil y exportaciones Expo Android/iOS aprobaron. Falta probar una petición realmente demorada/perdida en navegador y teléfono.

## 2026-10-16 — Aplicar backoff a la consulta de recibos push

- Si falla la consulta de recibos, la entrega permanece como ticket pendiente y el worker espera progresivamente entre 30 segundos y una hora; una falla de red ya no provoca una consulta cada 15 segundos.
- Los tickets con más de 23 horas sin recibo se cierran como no confirmados aunque el proveedor siga indisponible; un recibo `DeviceNotRegistered` desactiva el dispositivo. Cinco pruebas aisladas pasaron. Se agregó una aserción a la suite de cierre; no se ejecutó porque MongoMemoryServer recibió EPERM al abrir socket en este entorno. Credenciales y recepción real siguen pendientes.

## 2026-10-16 — Validar respaldo completo antes de restaurar

- La restauración ahora valida todo el manifiesto antes de crear colecciones, incluidos nombres duplicados, documentos, índices y coincidencia de base de datos. Un error estructural no deja una restauración parcial.
- Dos pruebas aisladas y la suite unitaria del backend aprobaron. Esto no acredita restauración persistente ni los respaldos diarios supervisados requeridos por RNF-07.

## 2026-10-16 — Limpiar temporales de fotos tras un timeout

- Si la conversión nativa termina después del límite de espera, Expo elimina su JPEG temporal al recibir el resultado tardío y conserva intacta la URI original.
- Ocho pruebas del pipeline, typecheck y exportaciones iOS/Android aprobaron. La operación real de cámara/galería y envío sigue pendiente en teléfonos.

## 2026-10-16 — Mantener válida la página de avisos en API

- La API rechaza páginas mal formadas, corrige solicitudes que superan la última página y devuelve la página 1 cuando no quedan avisos.
- Cinco pruebas del handler real con consultas Mongo simuladas y toda la suite unitaria del backend aprobaron. Se añadieron seis aserciones HTTP a la suite de cierre, que no se pudo iniciar por EPERM al abrir un socket local. El sondeo visual en teléfono y push real siguen pendientes.

## 2026-10-16 — Validar el contrato de avisos en web y Expo

- Ambos clientes verifican conteos, metadatos de página, títulos/cuerpos no vacíos y campos obligatorios de cada aviso antes de reemplazar la bandeja. Respuestas 2xx incompletas o incoherentes conservan los datos previos y dejan disponible el reintento.
- Pasaron 2 pruebas del parser web, 5 de Expo, build web, typecheck móvil y exportación para iOS/Android. El comportamiento visual ante error y la sincronización del teléfono siguen pendientes.

## 2026-10-16 — Llevar a la bandeja las métricas del panel técnico Expo

- “Asignadas” y “En atención” aplican el filtro, quitan la búsqueda previa y desplazan la vista hasta la lista correspondiente; si queda vacía, se muestra la opción de volver a todas. Las tarjetas anuncian su función accesible.
- Typecheck y exportación Expo Android/iOS aprobaron. Falta comprobar el toque y los estados vacíos con una cuenta técnica en teléfono.

## 2026-11-11 — Backlog importado a GitHub

Importación autorizada completada y verificada: 22 tarjetas en el proyecto privado 3 de Rodri-Paredes. Pendiente configurar vista Board y capturar para Word.
## 2026-11-20 — Citas para observaciones de tribunal

Se incorporaron fuentes estructuradas y campos de cita al documento de revisión de tribunal, conservando el contenido visible y el índice. La actualización interactiva en Microsoft Word y la revisión APA definitiva requieren comprobación; la bibliografía permanece como texto.
## 2026-11-20 — Correcciones parciales de referencias

Se ordenaron dos pares de referencias y se completaron los nombres de la fuente NIST en una copia nueva; falta revisión APA integral y comprobación interactiva en Word.
## 2026-11-22 — Observaciones adicionales del tribunal

Corrección documental de redacción seleccionada, alcance del tablero, transporte de imágenes, denominaciones y evaluación de viabilidad. La nueva versión conserva las correcciones previas y señala las limitaciones reales de implementación y operación.
## 2026-11-22 — Revisión ortotipográfica del documento

Correcciones puntuales de redacción, separaciones en títulos y tablas y una afirmación de seguridad no respaldada por la implementación. Se conservaron las evidencias y los campos existentes.
## 2026-11-22 — Comprobación de citas y referencias

Revisión estructural de campos y fuentes; corrección del orden de referencias NYC311 y de la presentación de cinco entradas bibliográficas. La actualización en Word de escritorio continúa sin comprobarse y la bibliografía es textual.

## 2026-11-25 — Revisión de referencias para defensa

Se corrigió la atribución de The Kanban Guide (2020) en la cita, la bibliografía y la fuente de Word, de acuerdo con la edición histórica publicada, y se verificaron estructura y paginación de la copia de entrega.

## 25/11/2026 — Carátula DOCX

Ajuste tipográfico en portada con Arial, escala y espaciado explícitos y ajuste entre pares de letras. Se conserva texto editable y el contenido del documento. Comprobación local de 210 páginas y 248 referencias; contraste final en Word web bloqueado por límite de uso de revisión automática.
## 05/12/2026 — Revisión del documento para la tutora

Se preparó `docs/entrega/revision-tutora-04-12/DOCUMENTO_PG - REYES PAREDES ANGEL.docx` a partir de la copia editable vinculada al PDF anotado. Se ajustaron portada, formato, introducción, metodología, marco teórico, citas, tablas, diagramas, conclusiones, referencias e índices conforme a las observaciones, sin convertir las evaluaciones pendientes en resultados. Se exportó y revisó el PDF homónimo de 192 páginas. Los 249 destinos del índice coinciden con la paginación final; se conservaron 66 figuras y 54 tablas. Las copias listas para compartir están en `Downloads/Entrega_tutora_05-12-2026/`. No se modificó el software ni se cargó la documentación privada a un repositorio público.
