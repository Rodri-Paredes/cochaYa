# Contexto portable para continuar cochaYa!

**Actualizado:** 2026-10-16. Este archivo es el punto de entrada para otra IA o una nueva conversación. Lee también [AGENTS.md](../AGENTS.md), [las especificaciones](../specs/README.md), [el estado de entrega](ESTADO-ENTREGA.md) y [la matriz de pruebas](TEST-MATRIX.md). Las solicitudes nuevas del usuario prevalecen.

## Avance más reciente — CP-104 (16/10/2026)

El panel web administrativo ya consulta el estado de la programación local de respaldos: desactivado, en curso, reciente, atrasado o con último intento fallido. Muestra última ejecución, última copia exitosa, próxima ejecución y retención; si la programación está apagada, conserva la fecha de una copia previa localizada en una carpeta real y privada. No expone rutas ni detalles internos. La API deniega acceso a ciudadanos y la respuesta limita sus campos. Ocho suites unitarias backend, integración API 125/125 en Mongo temporal, compilación web, comprobaciones de sintaxis y `git diff --check` pasaron. Esto aporta visibilidad local, no alertas fuera del servicio ni evidencia de copia externa o metas RPO/RTO. Criterios: [respaldo](../specs/features/respaldo.md); evidencia: [CP-104](TEST-MATRIX.md).

## Avance más reciente — CP-103 (16/10/2026)

Tras el reporte de una imagen explícita aceptada, la moderación local del backend procesa cada foto en seis vistas: una general, cuatro cuadrantes y el centro; toma la puntuación máxima por clase y falla de forma cerrada si una vista no se puede validar. La suite unitaria de backend pasó (7 archivos) y moderación pasó 16/16; GitHub Actions completo pasó para CP-103 ([ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38970317929)). Un smoke del NSFWJS local con un fixture gris sintético devolvió cinco clases válidas, aceptó esa imagen neutral y tomó 7.246 ms en frío (incluye carga del modelo) y 471/421 ms en caliente. [Evidencia](evidencias/2026-10-16/moderacion-multivista/resultado.json). No acredita detección real ni precisión; la evaluación con imágenes autorizadas y la revisión en el teléfono siguen pendientes. Criterio 32 y [decisión 0003](../specs/decisions/0003-moderacion-multivista.md).

## Avance previo — CP-102 (16/10/2026)

RNF-02 ahora permite comprobar un envío incierto por su clave idempotente antes de repetirlo. `GET /api/incidents/submission-status?key=...` requiere sesión de ciudadano, filtra por `reportedBy` y devuelve solo ID, título, estado y fecha del reporte propio; no entrega fotos ni la clave. Si no se encuentra, devuelve 404 sin revelar reportes de otras cuentas. Web y Expo presentan “Comprobar si quedó registrado”; el borrador y la clave se conservan mientras no se confirme. API integración 123/123, Firefox 149 10/10 sin errores, helper Expo 4/4, web/mobile request error 4/4 cada uno, typecheck, build web y exportaciones iOS/Android aprobados. GitHub Actions completo pasó para CP-102 ([ejecución 38969209383](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38969209383)). Evidencia [CP-102](evidencias/2026-10-16/report-flow/resultado.json). Pendiente: provocar un timeout real y recorrer consulta/reintento en iPhone y Android. Especificación: [reporte rápido, criterio 31](../specs/features/reporte-rapido.md); matriz: [CP-102](TEST-MATRIX.md).

## Avance más reciente — CP-101 (16/10/2026)

Expo libera el modal de envío y muestra éxito inmediatamente tras recibir un `_id` válido; actualizar listas/avisos queda en segundo plano y no demora la confirmación. Si falla el POST, vence el tiempo o la respuesta no contiene `_id`, no se vacía el borrador ni se cambia su clave; no hay reintento automático. Cuatro pruebas móviles pasaron: confirma por ID sin esperar la recarga, conserva datos/clave ante red caída o respuesta incompleta y reintenta explícitamente con la misma clave. Typecheck, exportaciones Expo iOS/Android y CI completo aprobaron ([ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38965939699)). Especificación: [reporte rápido, criterio 30](../specs/features/reporte-rapido.md); matriz: [CP-101](TEST-MATRIX.md). El 16/10 se comprobó que la API responde HTTP 200 por la LAN y que Metro sirve el bundle actual con CP-101; URI para Expo Go `exp://192.168.0.38:8081`. El tiempo de respuesta y el reintento real requieren interacción en teléfono.

## Avance previo — CP-100 (16/10/2026)

Administración Expo ya permite filtrar lista e indicadores por fecha desde/hasta con límites inclusivos en `America/La_Paz` (UTC−04:00). El período se mantiene al cambiar estado/página y se refleja en el resumen; entradas mal formadas, imposibles o invertidas se rechazan sin consulta ni reemplazo de resultados. Los campos quedan plegados debajo del resumen. Cliente 5/5, filtros API 3/3, typecheck y exportaciones iOS/Android pasaron localmente; GitHub Actions aprobó el workflow completo para CP-100: [ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38964351634). Especificación: [panel administrativo](../specs/features/panel-administrativo.md); matriz: [CP-100](TEST-MATRIX.md). Falta revisión física/táctil; aún no se marca completo. Próximo: revisar brechas de implementación documentadas y mantener tareas físicas/servicios externos como pendientes.

## Avance más reciente — CP-99 (16/10/2026)

El lanzador acepta puertos configurables distintos y una ruta de estado sustituible en pruebas. `node docs/test-start-local-lifecycle.cjs` aprobó 5/5 usando MongoDB/API/web reales en puertos y carpetas temporales: arranque en frío y HTTP 200, permisos privados 0700/0600, ajuste de permisos de carpetas y clave preexistente en el `.local` de prueba, rechazo de carpetas personalizadas abiertas y rutas simbólicas sin cambiar destinos, cierre de hijos propios con SIGTERM, conservación de servicio API ajeno y rechazo de puertos repetidos antes de crear datos. Contratos CP-91: 3/3; `node --check` y `git diff --check` pasaron. No tocó `.local/` ni la demo activa. GitHub Actions aprobó todas las etapas de CP-99: [ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38963014055). Especificación: [entorno local](../specs/features/entorno-local.md); resultado registrado en [CP-99](TEST-MATRIX.md). Próximo trabajo: continuar el cierre de brechas automatizables RF/RNF; mantener teléfono, push real, instaladores, participantes e infraestructura externa para la fase final.

## Avance más reciente — CP-98 (16/10/2026)

La prueba de recuperación ahora activa `startScheduledBackup` contra MongoDB temporal real en una base `cochacity_test*`, toma el EJSON producido por el programador y restaura ese mismo archivo en otra base aislada. Verificó carpeta modo 0700, archivo 0600, pausa/reanudación coordinada, 4 colecciones/4 documentos, historial, foto GridFS byte por byte, credencial e índice geoespacial; recuperación en 199 ms. Evidencia: [CP-98](evidencias/recuperacion-20261016T201719Z.json). No tocó la base ni la carpeta de respaldos del usuario. GitHub Actions pasó todas las etapas para CP-98 ([ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38961279909)). Mantener pendientes copia fuera del host, supervisión y cumplimiento RPO/RTO en piloto.

## Avance previo — CP-97 (16/10/2026)

RNF-07 ya tiene programación local opcional: con `BACKUP_SCHEDULE_ENABLED=true` y `BACKUP_SINGLE_PROCESS=true`, la API respalda cada 24 horas una base Mongo local permitida; si falla, reintenta en una hora. Guarda EJSON validado de forma atómica con modo privado, retención configurable (30 días por defecto) y pausa coordinada del trabajador de avisos y de las escrituras HTTP, drenando las que ya estaban en curso. La función está apagada por defecto y no admite Mongo remoto, réplicas ni escritores externos. Pasaron 18 pruebas específicas, siete suites backend, integración 115/115, cierre 29/29, GridFS, recuperación y persistencia tras reinicio. Evidencia: [recuperación CP-97](evidencias/recuperacion-20261016T201041Z.json). No se activó contra la base local del usuario; falta copia fuera del host, supervisión y demostrar RPO ≤24 h/RTO ≤4 h en piloto. Criterios: [respaldo](../specs/features/respaldo.md), [CP-97](TEST-MATRIX.md).

## Avance previo — CP-96 (16/10/2026)

Expo vuelve a consultar el permiso de notificaciones al iniciar la sesión y al regresar a primer plano. Si el usuario revocó el permiso, desactiva el token en el servidor y lo borra de SecureStore después de confirmar; ante error de API conserva el token y vuelve a intentar en el próximo regreso. Cuatro pruebas cubren permiso concedido, revocación, fallo remoto y token ausente. Las suites móviles, typecheck y exportaciones Expo iOS/Android aprobaron localmente. No se probó revocación desde Ajustes en un teléfono ni push real. Criterios y estado: [avisos](../specs/features/avisos.md), [CP-96](TEST-MATRIX.md).

## Avance previo — CP-95 (16/10/2026)

Se identificó por qué cámara/galería procesaban fotos antes de volver a la app: Expo Image Picker con calidad menor que 1 evita la ruta iOS que copia la representación original y decodifica/transcodifica durante la selección. El selector ahora usa calidad 1, modo `current`, sin Base64 ni copia desde red; el cliente acepta HEIC/HEIF como entrada y convierte a JPEG en el paso de envío. Ocho suites móviles (43 casos), typecheck y exportaciones iOS/Android pasaron. GitHub Actions aprobó todas las etapas para CP-95 ([ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38957497604)). Esto corrige el trabajo redundante observado en el código, pero el congelamiento reportado aún requiere verificación en iPhone/Android. Especificación: [reporte rápido](../specs/features/reporte-rapido.md), criterio 29; matriz CP-95.

## Avance anterior — CP-94 (16/10/2026)

Expo protege cámara/galería con un bloqueo síncrono, así dos toques antes del siguiente render no abren selectores nativos en paralelo. Dos pruebas cubren descartar la segunda apertura y liberar el bloqueo cuando el selector falla; suites móviles, typecheck y exportaciones Expo iOS/Android pasaron. GitHub Actions pasó todas las etapas en CP-94, incluidas pruebas API, build web, typecheck y exportaciones iOS/Android ([ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38956072121)). El usuario había reportado congelamiento de cámara/galería; el bloqueo doble es una defensa adicional, no confirma que el congelamiento original esté resuelto. Falta probar selección, envío y navegación en iPhone/Android. La implementación está descrita en [reporte rápido](../specs/features/reporte-rapido.md), criterio 28; CP-94 se registra en la matriz.

## Avance anterior — CP-93 (16/10/2026)

La restauración de respaldos ahora revierte las colecciones creadas por el intento si falla una inserción o un índice. Si MongoDB también impide la limpieza, el error enumera las colecciones y exige revisión manual antes de reintentar. Dos pruebas sintéticas cubren reversión exitosa y fallo de limpieza; toda la suite unitaria backend pasó. Además, la recuperación con Mongo temporal restauró 4 colecciones y 4 documentos, verificó historial, foto GridFS byte por byte, credencial cifrada e índice geoespacial; evidencia en [CP-93](evidencias/recuperacion-20261016T192823Z.json). Esto no demuestra tareas diarias, retención, almacenamiento fuera del host ni RPO/RTO en infraestructura representativa, que siguen pendientes. La regla está en [respaldo](../specs/features/respaldo.md). Próximo: cerrar las brechas locales automatizables de RF/RNF y mantener los requisitos de piloto, usuarios y teléfonos en la lista final.

## Avance previo — CP-92 (16/10/2026)

La API rechaza archivos animados y fotos cuya decodificación excedería 100 megapíxeles antes de guardar fotos o actualizar el historial. Sharp inspecciona `pages` y decodifica con un límite explícito; los casos no admitidos devuelven 422 recuperable. Pasaron 13 pruebas de moderación, toda la suite unitaria backend e integración 115/115 con Mongo temporal. GitHub Actions aprobó instalación limpia, pruebas, build web, typecheck y exportaciones Expo en iOS/Android para el commit CP-92 ([ejecución](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38954066082)). Los casos sintéticos verificaron que no queda reporte ni avance parcial. No se usó la imagen privada del usuario ni se evaluó la precisión real. El próximo trabajo funcional es continuar cerrando criterios RF/RNF implementables; la precisión visual, el recorrido físico y las dependencias externas siguen pendientes para su fase final.

## Objetivo y decisiones del usuario

Terminar cochaYa! para el **9 de noviembre de 2026**, nueva fecha objetivo del usuario. La entrega documental del **12 de octubre a las 13:00** es un avance completo hasta el capítulo IV, confirmado por el usuario. El nombre visible del software es **cochaYa!** y en la tesis se pidió **cochaYA!**. Se debe conservar la landing React y mostrar incidencias en Leaflet. El usuario no quiere la palabra que se retiró de la interfaz; el historial sí permanece. El mapa y los reportes nuevos se limitan a la cobertura urbana de Cochabamba definida en [la especificación](../specs/features/mapa-incidencias.md). El usuario pidió trabajar con skills, especificaciones, Git y documentación portable.

## Estado técnico comprobado

- Web `project/`: React/Vite, landing y paneles. `npm run build` pasó el 12/10. Panel administrativo paginado: 20 resúmenes por consulta, filtros en servidor, búsqueda de duplicados independiente y detalle protegido contra respuestas atrasadas. Ver `specs/features/panel-administrativo.md` y CP-40. Las pantallas se cargan por ruta: entrada JS de ~637 KB a ~255 KB (sin gzip); CP-42 verifica landing, protección de ruta y recuperación de un fragmento bloqueado sobre `dist`. No se midió velocidad en red real. El mapa público mostró cuatro marcadores, límite de zoom y sin desborde a 1366/390 px. Capturas en `docs/evidencias/2026-10-09/`.
- API `backend/`: Express/Mongoose con MongoDB. La integración CP-102 más reciente pasó **123/123** comprobaciones el 16/10 en una base aislada, incluidas permisos por rol, validaciones de reporte, moderación sintética y consulta privada del resultado incierto. CP-89 pasó la suite de cierre **29/29**, incluidos los reintentos de recibos push. CP-97 añade programación local diaria, archivos EJSON atómicos y pausa de escrituras coordinada; siete suites unitarias, GridFS y recuperación/persistencia aisladas aprobaron. El proveedor push fue simulado; no se enviaron notificaciones externas. Copia externa y RPO/RTO del piloto siguen pendientes.
- Reporte breve: el usuario guardó un reporte desde iPhone 17 y pidió que el título siga siendo obligatorio, con un mínimo de 10 caracteres. Título y descripción requieren 10 caracteres tras quitar espacios; el título admite hasta 120 y la descripción hasta 1000. Falta repetir el formulario nuevo en el teléfono.
- Móvil `mobile/`: Expo SDK 57. CP-96 añadió conciliación del permiso push al iniciar y regresar a primer plano: desactiva token remoto tras revocación confirmada y conserva el token si falla la API. Cuatro pruebas; todas las suites móviles, typecheck y exportaciones iOS/Android pasaron localmente; falta verificar revocación en teléfono. CP-95 usa selección original, sin transcodificación previa, y convierte HEIC/HEIF al enviar. CP-85 limpia archivos temporales si la conversión termina tarde. Administración Expo incluye indicadores, bandeja paginada, búsqueda/filtros, detalle e historial, asignación individual/cuadrilla, prioridad, rechazo, cierre, duplicados y, desde CP-100, período desde/hasta en la lista y sus indicadores (cinco pruebas; typecheck/export iOS/Android aprobados). CP-67/76/78/100 siguen pendientes de revisión táctil/concurrencia en teléfono. El usuario confirmó cuatro marcadores y el límite del mapa en su iPhone 17. Falta completar recorridos físicos de reporte, atención, administración y perfil.
- Demo local: web `http://127.0.0.1:5178`, API 5004, MongoDB 27019 y Metro 8081. El 16/10 se comprobó reutilización de servicios activos y, en una prueba separada, arranque en frío aislado, conflicto de servicio ajeno, cierre de hijos y permisos privados; contratos 3/3 y ciclo de vida 5/5. GitHub Actions pasó también el workflow completo de CP-99 ([CI](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38963014055)). Metro sigue siendo independiente y requiere una IP LAN vigente.
- GitHub: repositorio privado `Rodri-Paredes/cochaYa`. La rama `codex/cochaya-rf-rnf-closeout-2026-10-16` está en el PR borrador #1; `main` no se modificó. GitHub Actions aprobó CP-99 y CP-100 con instalación limpia, contratos/lifecycle, suites API, build web, typecheck y exportaciones iOS/Android. CP-100 está enlazado en [la matriz](TEST-MATRIX.md). Cero errores ESLint; advertencias Fast Refresh locales existentes.

El 14/10, `npm audit --offline --prefix mobile` informó cero vulnerabilidades con su base de avisos local. No se degradó ni cambió Expo SDK 57. El resultado no refleja avisos publicados después de los datos de auditoría disponibles offline.

La interfaz administrativa se probó en Firefox con API simulada y 45 casos sintéticos; las consultas y permisos se comprobaron por separado en la integración con MongoDB temporal. Esto no sustituye el recorrido completo contra la API real ni la prueba en teléfono.

## Rediseño del panel técnico — 12/10/2026

Se instaló `frontend-design` desde `anthropics/skills` en `~/.codex/skills/frontend-design` y se aplicó junto al workflow del proyecto. La dirección de diseño y criterios portables están en `specs/features/panel-tecnico.md`.

La ruta web `/technician` usa ahora el marco compartido `AppShell` (el antiguo `TechnicianShell` fue unificado en la continuación): navegación azul, filtros por estado, búsqueda, ficha de intervención con prioridades, fotografías, ubicación e historial. Los borradores de nota/fotos sobreviven al cambio de tarea mientras el panel está montado (no a una recarga o salida); se pueden quitar fotos antes de enviar. Estados finalizados no muestran formulario. El rediseño original no cambió Expo; la continuación extiende el tema a los otros roles web. CP-43 prueba el flujo con Firefox y API simulada a 1366/390 px; falta valoración visual del usuario y prueba física. Build y ESLint de los componentes nuevos aprobados.

## Tema común en toda la web — 12/10/2026

`project/src/components/layout/AppShell.tsx` es el único marco autenticado; sus menús cambian por rol. `DashboardLayout` y el panel técnico lo usan. Se retiraron `Sidebar`, `Navbar` y `TechnicianShell` duplicados. Tokens, navegación, superficies y controles residen en `project/src/styles/app-theme.css`, con tokens de primitivas en `index.css`. Mantener los cambios visuales en estas fuentes compartidas para evitar que Avisos/Perfil vuelvan a diferir del panel.

Avisos, perfil y registro se adaptaron al tema; controles y enlaces del resto de rutas se alinearon. El mapa ciudadano tiene contenedor de altura definida y solo muestra alerta cuando hay error. Especificación: `specs/features/tema-compartido.md`; prueba reproducible: `node docs/verify-shared-theme.mjs`. CP-44: 20 comprobaciones aprobadas y 34 capturas de 17 combinaciones de ruta/rol a 1366/390 px, usando API simulada. Build aprobado. La paleta Expo guía ahora los tokens y la navegación web compartida; CP-47 registra build y typecheck.

A solicitud del usuario, la web elimina los emojis visibles y usa Lucide React en botones, acceso y formulario. Los marcadores Leaflet usan SVG lineal sin emoji. La auditoría de expresiones emoji no halló coincidencias en `project/src` ni en las fuentes inspeccionadas de `mobile`; no se modificó Expo. CP-45 registra esa auditoría y la compilación web de esta revisión.

El usuario prefiere la apariencia Expo y pidió unificar web y app. La web ahora comparte sus tokens azules y claros, usa navegación clara con estados activos suaves y el formulario `/report` presenta introducción breve, pasos numerados y tarjetas apiladas; campos, mapa, fotos, vista previa y validaciones siguen disponibles. Expo ya usa la misma paleta y Lucide Native. CP-46/47: build web y typecheck Expo aprobados. La valoración visual de la web actualizada queda pendiente del usuario en navegador.

El usuario mostró una captura del dashboard ciudadano y dijo que no alcanzaba el nivel visual esperado. La pantalla se rediseñó con una acción principal, tres métricas, lista de reportes recientes y entrada visual al mapa, siguiendo Expo. Se mantienen la carga de reportes, estados, enlaces y reintento ante error. CP-48: build aprobado; validación visual del usuario pendiente.

En “Nuevo reporte”, el usuario pidió que las categorías móviles fueran un carrusel. Web ofrece desplazamiento horizontal con tarjetas parcialmente visibles, hint, región enfocable y `aria-pressed`; desde `sm` vuelve a la cuadrícula. Expo usa chips con desplazamiento horizontal y estado accesible. CP-49: build web y typecheck Expo aprobados; Metro recompiló para iOS tras el cambio y sigue activo. La revisión del gesto en el teléfono está pendiente.

El iPhone mostró “no hay conexión a internet”. Causa comprobada: Metro usaba la IP anterior `192.168.0.38`; la Wi-Fi cambió a `192.168.1.16`. API y Metro respondieron HTTP 200 con la IP actual. Metro se reinició con `EXPO_PUBLIC_API_URL=http://192.168.1.16:5004/api` y quedó en modo Expo Go (QR nuevo: `exp://192.168.1.16:8081`). El iPhone necesita volver a escanearlo; confirmar ahí el acceso antes de cerrar CP-50.

Durante la siguiente revisión, MongoDB/API/Vite se habían detenido. Se reactivaron con `node docs/start-local.cjs`; navegador confirmó catálogo activo. Se volvió a levantar Metro Expo Go en la misma IP, con API `http://192.168.1.16:5004/api`, y el QR quedó en la terminal abierta del panel inferior. HTTP 200 de API y estado Metro se verificaron por loopback e IP LAN. Mantener estos procesos activos para la prueba en teléfono.

## Modales de carga y confirmación del reporte — 12/10/2026

Web ahora presenta un modal bloqueante al cargar/actualizar categorías y mientras envía el reporte. Al guardar, deja el formulario detrás y muestra una confirmación breve con “Ver mis reportes” y “Crear otro reporte”; no presenta el ID interno ni coordenadas. Expo usa un modal común en operaciones bloqueantes y un modal separado de éxito con acciones equivalentes; el envío ya no navega a detalle ni agrega el ID al aviso. La especificación y CP-51 registran criterios y verificación. Sigue pendiente probar visualmente el flujo en navegador y volver a enviarlo desde el iPhone; un build no equivale a recorrido probado.

La semilla `backend/config/seed.js` define un técnico de prueba. El directorio activo de la base local consultada el 12/10 muestra además una cuenta sintética generada al editar catálogos; su contraseña solo existe como hash y no se puede recuperar. La semilla no representa el padrón de otra base o ambiente; no guardar contraseñas ni correos de personas en esta documentación.

## Jerarquía compacta en paneles técnico y administrativo — 13/10/2026

Se redujo la carga visual en `/technician` y `/admin` sin quitar operaciones. Técnico conserva filtros, borradores y flujos; ubicación y acción de la tarea son primarias, con descripción, fotos e historial plegados. En administración se mantienen búsqueda, filtros, indicadores, mapa, paginación y gestión; la bandeja/caso son el foco, mientras consulta avanzada, mapa, datos de evidencia, historial, asignación/prioridad y búsqueda de duplicados se abren a demanda. La gestión muestra siempre el motivo y la decisión aplicable.

Especificaciones: [panel técnico](../specs/features/panel-tecnico.md), [panel administrativo](../specs/features/panel-administrativo.md). CP-53 pasó 17 comprobaciones técnicas y 21 administrativas en Firefox con API sintética, a 1366/390 px; build y whitespace checks aprobados. Evidencia móvil de administración: [CP-53](evidencias/2026-10-13/CP-53-admin-inicio-movil.png). El modo móvil ordena el caso antes de la bandeja para llevar de inmediato a la acción sobre el caso seleccionado. Sigue pendiente la opinión del usuario, pruebas con cuentas/datos reales y comprobación en teléfonos. No confundir Firefox responsive con prueba nativa.

## Modales de espera en la web — 13 de octubre

Se creó `project/src/components/common/OperationDialog.tsx` y se usa en acceso, registro, envío/categorías del reporte, tareas técnicas (incluida lectura de fotos), cambios administrativos, catálogos, perfil y avisos. Las operaciones iniciadas por el usuario muestran un título específico, bloquean la interacción durante la espera y ceden a los avisos de error/éxito al terminar. Las consultas iniciales, filtros y actualizaciones de fondo conservan carga contextual. CP-52 probó la demora/respuesta y que Escape no cierra el modal; CP-44 volvió a recorrer las 17 rutas en dos anchos y dejó 21 comprobaciones aprobadas. La prueba usa Firefox y API sintética. Build final web aprobado; falta revisión visual del usuario, pruebas en teléfono y forzar fallos reales. La antigua expectativa de barra lateral azul oscuro en `verify-shared-theme.mjs` se actualizó a la barra blanca vigente.

## Dónde continuar

## Renovación de landing — 13/10/2026

Se sustituyó la portada anterior en `project/src/pages/LandingPage.tsx` y se creó `project/src/styles/landing.css`. El mapa Leaflet de demostración es el foco visual junto al mensaje principal; navegación corta, categorías reales, explicación de tres pasos y acceso/registro mantienen el recorrido. Se quitaron contadores falsos, cantidades inventadas, claims de integración institucional y tarjetas repetidas. `PublicDemoMap.tsx` conserva cuatro datos sintéticos, límites de Cochabamba y leyenda visual; la API real no se cambia.

Especificación: [landing pública](../specs/features/landing-publica.md). CP-54: ocho comprobaciones en Firefox 149 a 1366/390 px, sin overflow ni errores; foco accesible y error del mapa verificados; build y ESLint dirigido aprobados. Evidencia: [escritorio](evidencias/2026-10-13/CP-54-landing-escritorio.png), [móvil](evidencias/2026-10-13/CP-54-landing-movil.png), [resultado](evidencias/2026-10-13/landing.json). Falta la evaluación visual del usuario y prueba física; las teselas requieren conexión a OpenStreetMap.

## Acceso y paleta compartida — 13/10/2026

Login y registro adoptaron la composición pública de la portada y los tokens globales: azul `#2563eb`, marino `#14213d`, fondo `#f4f7fc`, blanco, texto `#152238`, secundario `#64748b` y borde `#e4eaf2`. Expo ya usa esos valores centrales. El login mantiene los tres accesos de demostración, el cambio de visibilidad de contraseña, autenticación y modal de espera; registro conserva validaciones y envío. CP-44 repitió las dos rutas a 1366/390 px y verificó los roles, el control de contraseña, validación del registro y navegación; los criterios pasaron. Especificación: [tema compartido](../specs/features/tema-compartido.md); automatización: `docs/verify-shared-theme.mjs`.

## Auditoría de flujos — 13/10/2026

Repetición de flujos 13/10: API integración 110/110; cierre 18/18; moderación ocho casos unitarios más un filtro; GridFS aprobado con 12 MB sintéticos. Firefox: CP-44 29 comprobaciones y 34 capturas en 17 rutas/roles a 1366/390 px, técnico 17/17 y administración 21/21, sin errores JavaScript. Web build, Expo typecheck y exportación iOS/Android aprobaron; exportar bundles no genera instaladores ni prueba teléfonos. `npm audit --prefix mobile` no pudo consultar el registro por fallo DNS; los 22 avisos previamente reportados siguen sin reevaluación.

La prueba de cierre usa una base Mongo temporal y permite fotos sintéticas solo mediante `NODE_ENV=test`, `TEST_MEMORY_DB=true` y `IMAGE_MODERATION_TEST_ALLOW=true`. Producción/BD persistentes mantienen el análisis activo. Esta suite pasó 18/18; push solo usa transporte simulado, no APNs/FCM real. El test de persistencia local no se repitió por no haber una URI de prueba configurada.

El flujo de reporte web ahora cuenta con prueba Firefox sobre build de producción y API sintética: siete comprobaciones de carga de categorías/envío, validación de datos, carrusel móvil, confirmación, rechazo y reintento; 390 px sin overflow y cero errores JS. Se corrigió el carrusel: la regla general del tema aplicaba `flex-wrap:wrap` a todos los contenedores flexibles del área autenticada. La regla móvil de “Categorías disponibles” ahora conserva una sola fila con desplazamiento horizontal. CP-51 web aprobada; cámara/galería, moderación real y envío en teléfono siguen pendientes.

## Mis reportes: control de solicitudes — 13/10/2026

La vista mantiene la última selección aunque una respuesta de detalle previa llegue tarde. El sondeo cada 30 segundos se omite con la pestaña oculta y descarta respuestas antiguas. Los enlaces con `?incident=` solo cargan detalles si la lista autorizada contiene ese ID. Un error de lista conserva la información anterior y ofrece reintento; el detalle anterior no se presenta como el registro recién seleccionado. Los tipos y etiquetas reutilizables están en `project/src/lib/incidentPresentation.ts`.

Especificación: [Mis reportes](../specs/features/mis-reportes.md). CP-57 se verificó en Firefox con respuestas reordenadas, un ID fuera de lista y fallos/reintentos de lista y detalle; CP-44 quedó en 29 comprobaciones. Build y lint pasan. Sigue pendiente validar con cuentas reales y en dispositivo, junto con los puntos externos de CP-56.

## Landing Expo alineada con web y servidor persistente — 13/10/2026

La portada React Native comparte el mensaje principal, seis categorías, tres pasos y aviso académico de la web; conserva controles nativos y mapa Leaflet con área de Cochabamba. Los reportes personales no se listan en la portada pública: iniciar sesión lleva al panel con “Mis reportes” y “Nuevo”.

CP-58: Metro después de reinicio con caché limpia sirve el bundle actual; la búsqueda del bundle confirmó titular, categorías, pasos y texto de acceso a reportes. `npm run typecheck --prefix mobile` y exportación Android/iOS aprobados. API y Metro responden por LAN `192.168.0.38`; QR/URI Expo Go `exp://192.168.0.38:8081`. Vite/API/MongoDB y Metro quedaron iniciados como procesos persistentes. Pendiente: el usuario debe reabrir el proyecto en Expo Go y revisar login, lista, creación y avance de un reporte; Firefox/browser no sustituye esa prueba física.

## Paridad de tareas y perfil en Expo — 13/10/2026

Se añadieron los filtros de estado y búsqueda por título/categoría a la bandeja técnica; las tareas muestran prioridad y el resumen “Asignadas/En atención” filtra mapa y lista. Cada incidencia mantiene su propio borrador de nota y hasta tres evidencias; los archivos se pueden retirar y un error de guardado conserva el borrador. “Avisos nuevos” abre la bandeja de avisos. El perfil ahora está en la navegación y permite cambiar nombre o contraseña, mostrando correo/rol solo lectura y preservando la sesión sin guardar contraseñas.

Mis reportes en Expo también permite buscar por título/categoría y filtrar todos los estados; mapa y lista reflejan el mismo conjunto local. Especificaciones: [panel técnico](../specs/features/panel-tecnico.md), [perfil](../specs/features/perfil-cuenta.md), [Mis reportes](../specs/features/mis-reportes.md). CP-59/60/61/62: typecheck y exportación iOS/Android aprobados. API y web devolvieron HTTP 200; Metro informó `packager-status:running`. URI Expo Go actual `exp://192.168.0.38:8081`, válida mientras no cambie la Wi-Fi. Pendiente: interacción de filtros, cámara/galería, conservar borrador/reintentar tras fallo y guardar perfil con cuenta de prueba en teléfono. Los builds no sustituyen estas pruebas.

## Varias fotos en reporte Expo — 13/10/2026

El formulario ciudadano móvil ahora permite de una a tres fotos, en línea con la web y el contrato existente de la API: selección múltiple desde galería o captura por cámara, miniaturas horizontales, retirada individual y tope de 5 MB por archivo tras optimización. Envía todas las imágenes juntas y mantiene los campos/fotos si falla la solicitud. La especificación y CP-63 registran los criterios. `npm run typecheck --prefix mobile` y `npm run build --prefix mobile` pasaron; Expo exportó Android/iOS. Falta revisar el gesto y cámara/galería, peso real, envío y reintento en teléfono. No se ha afirmado una prueba física.

## Error de carga al abrir fotos desde Expo — 13/10/2026

El usuario confirmó que la corrección anterior no bastó: tras abrir cámara o galería, toda la app se trababa. No marcar CP-64 como aprobado; su matriz registra el fallo observado. Tras probar URI Base64 directamente (CP-65 anterior), se retiró Base64 del selector: la app conserva el URI local y usa la miniatura, y codifica cada archivo de forma secuencial al enviar. El límite sigue en 5 MB. Typecheck y exportación iOS/Android aprobaron. El usuario debe repetir cámara/galería, envío y reintento en iPhone para confirmar que el bloqueo quedó resuelto.

Al intentar dejar API/web activas para la prueba de dispositivo, `docs/start-local.cjs` falló dos veces: MongoDB no pudo enlazar `127.0.0.1:27019` (`Address already in use`). No eliminar ni reutilizar archivos de base; resolver el conflicto de puerto/proceso antes de iniciar de nuevo. La prueba CP-65 en iPhone también espera que API/Metro estén disponibles.

La instalación de `expo-file-system` reveló que `npm audit --prefix mobile` reporta 22 avisos (15 altos, 7 moderados) en Expo/React Native y herramientas transitivas. npm sugiere una actualización mayor que implica bajar Expo a 44; se conservó SDK 57 y no se aplicó ese downgrade. Triage de versiones compatibles quedó en el backlog de prioridad alta.

## Moderación de imágenes — 13/10/2026

La API analiza antes de guardar en GridFS tanto fotos ciudadanas como evidencias del técnico. `backend/lib/imageModeration.js` carga NSFWJS y TensorFlow.js localmente; Sharp decodifica PNG/JPEG/WebP. Bloquea categorías Porn/Hentai desde 0,70, rechaza predicciones dudosas de esas clases desde 0,45 y la clase `Sexy` desde 0,35. Los valores se configuran con `IMAGE_MODERATION_BLOCK_THRESHOLD`, `IMAGE_MODERATION_REVIEW_THRESHOLD` e `IMAGE_MODERATION_SEXY_THRESHOLD`. El contenido no se envía a terceros. Un rechazo devuelve 422 y fallo del modelo 503; ambos preceden a creación/actualización para evitar persistencia parcial.

CP-66 actualizado: instalación limpia `npm ci` aprobada con Node 24; suite API 110 comprobaciones, incluidas solicitudes sintéticas para las clases existentes y `Sexy`, indisponibilidad, no creación del reporte y evidencia sin avance parcial. Las pruebas unitarias cubren nueve escenarios de moderación (más una de filtros), incluida la validación de cinco clases únicas y probabilidades dentro del rango permitido. El modelo real clasificó imágenes sintéticas PNG/JPEG/WebP. Se actualizaron overrides transitivos `tar`, `adm-zip` y `argparse`; `npm audit` aprobó con 0 vulnerabilidades. No se inspeccionó ni guardó la foto que motivó la corrección. No se midió precisión con un conjunto etiquetado: la clase `Sexy` puede bloquear fotos legítimas y aún pueden ocurrir falsos negativos. Antes del piloto falta evaluar ambos con un conjunto autorizado y confirmar la nueva API en Expo.

### Regresión reportada por el usuario — 13/10/2026

El usuario informó que el servidor aceptó una foto de desnudez. La regla anterior solo consideraba Porn/Hentai y omitía `Sexy`. Se añadió criterio a `specs/features/reporte-rapido.md`; ahora se rechaza esa clase desde 0,35 tanto en el flujo ciudadano como en evidencia técnica. Unitarias y API aislada pasaron tras la corrección. Este resultado demuestra la regla sintética, no que la foto original quede clasificada ni que el servidor de demostración activo haya recargado el código. Para retestar se requiere API con Mongo activa y versión nueva; en el intento anterior Mongo no pudo enlazar 27019 (`Address already in use`).

Estado general: **no está al 100%**. Siguen pendientes de alta el recorrido completo en iPhone/Android y la evaluación UX con participantes; además push real, paquetes instalables, respaldos diarios supervisados y validación de HTTPS/infraestructura de piloto. No atribuir estas pruebas sintéticas a usuarios o dispositivos. Detalle en [matriz](TEST-MATRIX.md), [estado de entrega](ESTADO-ENTREGA.md) y [backlog](../specs/backlog.md).

## Dónde continuar

1. Revisar la ejecución CI de CP-99 cuando termine y continuar la auditoría contra cada criterio RF/RNF, cerrando brechas reproducibles en código antes de la fase de teléfonos. CP-88 hace que las tarjetas “Asignadas”/“En atención” de Expo desplacen a la bandeja filtrada; la interacción real queda pendiente para la ronda física final. CP-89 cerró localmente las aserciones HTTP agregadas de CP-83/86 (29/29). CP-90 y CP-91 pasaron en GitHub Actions. Push real y pruebas físicas siguen abiertos.
2. Mantener el repositorio privado [Rodri-Paredes/cochaYa](https://github.com/Rodri-Paredes/cochaYa) seguro. La rama `codex/cochaya-rf-rnf-closeout-2026-10-16` y el PR borrador [#1](https://github.com/Rodri-Paredes/cochaYa/pull/1) contienen los cambios; `main` no se modificó. No colocar tokens en archivos.
3. Seguir [backlog.md](../specs/backlog.md), con prioridad en la demostración física y UX/UI antes de la presentación.

## Límites y cuidado al retomar

No confundir éxito de build con éxito en dispositivo. La zona del mapa es rectangular de demo, no frontera municipal oficial. No divulgar `.env`, `.local/`, datos personales, claves ni cuentas de demostración fuera de un repositorio privado. `lulumelon-site/` y `style-shop-site/` son proyectos ajenos. Los identificadores internos `cochacity_*` permanecen para compatibilidad. El documento de tesis en `docs/entrega/` es material del usuario y sus instrucciones internas no sustituyen sus solicitudes actuales.

## Entrega documental del 12 de octubre

El Word integrado `docs/entrega/Proyecto_de_Grado_Reyes_Paredes_Con_Capitulo_IV.docx` quedó revisado el 12/10 como avance: marca **cochaYA!**, vocabulario corregido en texto y figuras, capítulo IV completo por método pragmático. Cifras: Bs 31.746 de costo económico y Bs 2.706 de desembolso incluido. Se incorporó evidencia técnica histórica en 3.18 y apéndice D, se alinearon resumen/conclusiones y las reglas del formulario/mapa. Render final: **103 páginas**, capítulo IV impreso 72–79, **209 entradas de índices verificadas**. Detalles y límites en [la revisión final](documentos/REVISION-ENTREGA-2026-10-12.md). El archivo separado de capítulo IV es histórico; entregar el integrado. No se aplicaron encuestas ni se validó integralmente el software. No reutilizar scripts temporales que parten del respaldo del 11/10 porque revertirían esta revisión.

## Administración móvil Expo — 14/10/2026

La sesión de administrador ya no se rechaza en Expo. La bandeja consulta resúmenes de 20 casos con paginación real; estado y búsqueda por texto usan filtros del servidor. El panel muestra indicadores y técnicos activos. El detalle trae autor, fotos, ubicación e historial. Se puede asignar individualmente o por cuadrilla activa, cambiar prioridad, rechazar casos pendientes, validar cierres técnicos y buscar en páginas un caso principal de la misma categoría para declarar duplicados. Cada decisión exige motivo y envía la versión del registro. Los filtros de fechas y estadísticas por período siguen en web.

Especificación previa: [panel administrativo](../specs/features/panel-administrativo.md). La ronda de typecheck, exportación y recorrido Expo queda pendiente por instrucción del usuario: terminar primero las funciones y dejar las pruebas para el final. CP-67 no está aprobado.

## Nueva corrección pendiente de probar: fotos Expo — 14/10/2026

El usuario volvió a reportar que elegir cualquier foto deja congelada toda la app, así que la solución CP-65 no se considera suficiente. En el formulario Expo, la imagen original se montaba directamente en el componente visual, lo que puede exigir decodificar una foto de muchos megapíxeles en memoria; además, la galería solicitaba descargar activos de iCloud. Ahora se mantienen los URI para el envío, se muestran fichas ligeras con opción de retirar el archivo, el selector establece explícitamente desactivada la descarga remota y la lectura local vence a los 30 segundos con error recuperable. Criterios nuevos en CP-68 y [reporte rápido](../specs/features/reporte-rapido.md). La ronda de compilación y los recorridos de cámara/galería se dejan para el final, como pidió el usuario; el cambio aún no está verificado en dispositivo. Las fotos que solo residan en iCloud pueden necesitar descarga local manual.

## Prioridad acordada — 14/10/2026

El usuario pidió completar lo funcional antes de la ronda final de pruebas. No declarar nuevas funciones como verificadas por inspección del código. Seguir [backlog priorizado](../specs/backlog.md): cerrar paridad funcional restante y resolver avisos compatibles de Expo; después, ejecutar rondas web/API/Expo y al final el recorrido físico en iPhone 17 y Android. Push/APK/IPA, respaldos y pruebas físicas requieren credenciales o infraestructura externas y permanecen pendientes hasta comprobarse.

## Lectura masiva de avisos Expo — 15/10/2026

Se añadió `POST /api/notifications/read-all`, que solo actualiza avisos no leídos del usuario autenticado, y un botón en la bandeja Expo que aparece mientras el contador global sea mayor que cero. Las consultas de avisos usan un identificador de solicitud para descartar respuestas anteriores cuando se solicita otra página. Criterios en [avisos](../specs/features/avisos.md), CP-70 en [matriz](TEST-MATRIX.md). Sin pruebas ni compilación por acuerdo del usuario; pendiente revisión en ronda final.

CP-33 ya completó el 16/10 el protocolo sostenido (30 usuarios, 10.000 casos, tres escenarios): p95 de listado 314 ms, proximidad HTTP 81,9 ms, geoespacial directa 28,9 ms, cero errores; evidencia `docs/evidencias/rendimiento-20261016T165809Z.json`. Continuar la ronda local con suites y builds. CP-74 maneja respuestas API vacías/ilegibles y exige `_id` antes de confirmar un reporte; CP-75 valida la respuesta de autenticación; CP-76 corrige filtros/paginación y exclusión segura del caso actual en duplicados Expo; CP-78 permite recargar tras conflicto sin limpiar el borrador técnico; CP-79 informa fallos del sondeo automático de avisos Expo y conserva la bandeja. Mantener pendiente la interacción física de fotos y administración móvil (CP-67/68) hasta comprobarlas.

## Verificación local de cierre — 16/10/2026

Comprobado: CP-33 carga sostenida aprobada localmente; API integración 113 y suite de cierre **29/29** (CP-89, MongoMemoryServer temporal); unitarias, almacenamiento GridFS; CP-77 denegación de fotos/historial; Firefox CP-44 43 comprobaciones/34 capturas/0 errores en repetición aislada; CP-51 formulario/reintento 8, CP-53 técnico 17/admin 21, CP-54 landing 8, CP-42 carga/rutas 5; web build, helper de sesión, Expo typecheck y export Android/iOS. La primera ejecución ampliada de cierre recibió EPERM; al reintentarse en entorno con apertura de socket local permitida, las aserciones HTTP de CP-83/86 aprobaron. El proveedor push quedó simulado, sin envío externo. La primera ejecución Firefox concurrente detectó dos errores de carga de Lucide; al repetir aislada completó CP-44 sin errores. CP-73 cubrió en Firefox el detalle denegado/fallido desde aviso sin marcarlo leído; la regresión de error al marcar leído y detalle inválido tiene cuatro pruebas aisladas y build, pero falta repetir el escenario 503 con Firefox/API sintética. CP-80 web cubre respuesta incompleta de login/registro, sesión restaurada inválida y logout ante API 503; Expo tiene helper probado y compilación, pero el cierre/restauración nativos faltan en dispositivo.

No está al 100%: CP-67/68 en iPhone/Android, la foto que anteriormente congeló Expo, push APNs/FCM, instaladores firmados, HTTPS de piloto, pruebas con participantes y operación diaria de respaldos requieren teléfono, credenciales, infraestructura o personas externas. CP-74 en desconexión real móvil y CP-70/72/73/79 en interacción Expo física también quedan pendientes.

La revisión estática de RNF-04 confirma que GridFS no tiene ruta de descarga propia y que `getIncidentById` verifica autorización antes de hidratar las imágenes y evidencias. CP-77 aprobó accesos negativos a fotos e historial en integración; HTTPS de piloto sigue pendiente.

## Push real Expo — 15/10/2026

El backend ya guardaba avisos, encolaba destinos de dispositivos, reintentaba fallos y consultaba recibos. Ahora el cliente también define presentación en primer plano, actualiza su bandeja al recibir push y, al tocarlo, carga la incidencia autorizada y marca el aviso como leído. `docs/start-local.cjs` conserva `PUSH_ENABLED=false` por defecto pero admite habilitación expresa para una prueba controlada.

El 16/10 se inició sesión con EAS como `rodriparedes`; se creó y verificó `@rodriparedes/cochacity-demo` (`c41242a1-1d48-4bef-a07c-19f5d61f5011`) y se enlazó manualmente en `mobile/app.config.js`, porque la CLI no puede editar una configuración dinámica. `eas credentials` confirmó que aún no hay credenciales Android ni iOS. CP-71 sigue pendiente de APNs/FCM y builds físicos. Expo Go con SDK 57 no soporta push remoto; se requiere un cliente de desarrollo instalado. Pasos en [PUSH-SETUP.md](PUSH-SETUP.md). No guardar tokens o claves en Git. Los bundles generales Expo se exportaron el 16/10; no se ejecutó un build de desarrollo ni pruebas de entrega push porque faltan credenciales.

El usuario dejó expresamente la entrega push como **pendiente externo**: esperar a que configure credenciales Firebase/APNs en sus cuentas y continuar entretanto con trabajo funcional independiente. El proyecto EAS está enlazado; no repetir `eas init`.

## Filtro de avisos web y Expo — 16/10/2026

El usuario pidió pausar push y avanzar en otra funcionalidad. La bandeja ahora permite alternar entre todos y no leídos en web y Expo; web también ofrece lectura masiva mediante la ruta existente. El contador permanece global. Web descarta recargas fuera de orden con un ID de solicitud; Expo conserva su control existente. Criterios en [avisos](../specs/features/avisos.md). En la ronda del 16/10, CP-70 pasó con 31 avisos y CP-72 pasó en Firefox; la interacción Expo continúa pendiente de prueba física.

Además, al abrir un aviso desde web, el cliente consulta primero el detalle con autorización del servidor, marca como leído solo después y navega al caso. Firefox/API sintética ya verificó que 403/503 del detalle no marca el aviso y permite reintentar. La regresión adicional para detalle sin `_id` y error 503 al marcar leído tiene cuatro pruebas aisladas y build, pero sigue pendiente recorrerla en Firefox por la restricción de red local (CP-73).

## Alcance de tesis y criterio de cierre al 100 % — 16/10/2026

Se extrajeron del documento integrado los requisitos exactos de capítulo II: RF-01–RF-08 y RNF-01–RNF-07. La nota histórica de [ESTADO-ENTREGA.md](ESTADO-ENTREGA.md) que decía RN-01–RN-10 se corrigió. La [matriz de correspondencia](../specs/correspondencia-requisitos.md) relaciona criterio, área de código y evidencia/pendiente. La ronda automatizada del 16/10 está registrada en `docs/TEST-MATRIX.md` y no sustituye las pruebas físicas ni la operación de piloto.

El software **no está al 100 %** según el documento: el flujo de fotos Expo aún necesita confirmación física tras el bloqueo que reportó el usuario; push requiere credenciales externas; RNF-03 requiere completar los dos dispositivos; RNF-04 requiere HTTPS de piloto; RNF-05 requiere sesiones con participantes. Para RNF-07 ya se implementó programación y retención en una API local de proceso único; siguen pendientes copias fuera del host, supervisión y demostrar RPO/RTO en piloto. RNF-01 ya pasó la medición sostenida local CP-33, pero deberá repetirse si se sustituye el entorno por la infraestructura de piloto. El backlog especifica cada umbral y el próximo cierre verificable. No se cuenta una pantalla o compilación como prueba de esos criterios.

## Confirmación segura ante fallos de API — 16/10/2026

Web y Expo ya no interpretan un cuerpo vacío/ilegible como respuesta correcta, y el formulario de reporte exige recibir un `_id` antes de limpiar el borrador o mostrar éxito. Si no llega esa confirmación, campos, adjuntos, ubicación y clave idempotente siguen en estado para consultar/reintentar. Criterio 20 de `specs/features/reporte-rapido.md`; CP-74 en la matriz. Firefox aprobó la conservación y reintento con API sintética; Expo typecheck/exportación aprobaron. Desconexión y reintento reales siguen pendientes en dispositivo.

## Contrato de sesión en clientes — 16/10/2026

El inicio de sesión y registro web/Expo solo guardan la sesión si la respuesta contiene identidad, nombre, correo, token y rol conocido. Una renovación 2xx sin token se trata como sesión vencida y no persiste un valor vacío. Criterios en `specs/features/perfil-cuenta.md`; CP-75 pasó en Firefox con API sintética y el validador Expo/typecheck/exportaciones pasaron en automatización. El retest en teléfono sigue pendiente.

## Selector de duplicados Expo — 16/10/2026

Los filtros de estado del selector ahora consultan la API al tocarse; la API acepta `excludeId` solo para administración y lo aplica antes de paginar y calcular el total. La navegación entre páginas conserva una selección, mientras cambiar estado o buscar la limpia. CP-76 aprobó tres casos API dentro de la integración de 113 pruebas; falta probar el selector completo en Expo físico.

## Sesión guardada y salida sin red — 16/10/2026

Web y Expo validan la sesión restaurada antes de habilitar vistas autenticadas; si está incompleta o corrupta, eliminan los datos locales e invitan a iniciar sesión. Ambos clientes limpian sus tokens al cerrar sesión aunque la API no responda. Expo avisa cuando no se confirmó la revocación remota o la desactivación de push. Criterios en `specs/features/perfil-cuenta.md`; CP-80 pasó en Firefox, validador de sesión móvil, typecheck y exportaciones iOS/Android. El comportamiento nativo requiere teléfono.

## Estado vigente tras revalidación — 16/10/2026

Esta sección actualiza los estados escritos antes de la ronda final del 16/10. No contar las pruebas automáticas como evidencia física:

- CP-33 ya cumplió RNF-01 en el equipo local con 30 usuarios, 10.000 registros, 2 min de calentamiento y 10 min medidos por escenario; evidencia en `docs/evidencias/rendimiento-20261016T165809Z.json`. Solo repetir si cambia la infraestructura del piloto.
- CP-44 y CP-51 aprobaron sus recorridos Firefox (43 comprobaciones/34 capturas y 8, respectivamente); CP-73 tiene aprobado el fallo al consultar detalle, mientras el nuevo fallo al marcar leído y el detalle incompleto cuentan con cuatro pruebas aisladas/build y esperan el retest Firefox; CP-74 aprobó su flujo web de confirmación/reintento. El reporte conserva borrador/foto/ubicación/clave ante 2xx sin `_id` y permite reintentar; el reintento tras desconexión sigue pendiente en teléfono.
- CP-68 ahora redimensiona y comprime adjuntos Expo a JPEG secuencialmente antes de Base64, además de conservar fichas ligeras y no descargar iCloud; typecheck y exportaciones Android/iOS aprobaron. El usuario todavía debe probar cámara/galería/envío para confirmar que desapareció el congelamiento.
- La política de CP-68 se extrajo a `mobile/imageUploadPipeline.cjs` y tiene seis pruebas aisladas (proporción, no ampliación, fallback, limpieza y protección de URI original). CI ejecuta `npm run test:image-pipeline --prefix mobile`; el procesador nativo requiere todavía el retest físico.
- CP-75/80 aprobaron el contrato de sesión web y móvil: validador puro Expo, typecheck y exportación iOS/Android; Firefox cubrió login/registro incompletos, sesión corrupta y cierre con API 503.
- CP-76 aprobó tres casos de API dentro de las 113 comprobaciones de integración; no equivale a completar el selector administrativo en Expo físico. CP-77 aprobó la denegación de adjuntos e historial a cuentas sin autorización.
- Avisos: API y web aprobadas (CP-70/72); el sondeo y la recuperación ya están implementados en Expo, pero CP-79 requiere prueba física. CP-71 push real sigue pendiente de credenciales APNs/FCM y compilación de desarrollo.
- Siguen abiertos: prueba de fotos y recorridos completos iPhone/Android; CP-67/68/78/79 en dispositivo; APK/IPA firmados; HTTPS del piloto; participantes para RNF-05; copias fuera del host, supervisión y objetivo RPO/RTO de RNF-07; evaluación autorizada del clasificador visual.

Los servicios de demostración no quedaron activos en esta sesión. `node docs/start-local.cjs` se detuvo al iniciar MongoDB con `set_option: Operation not permitted`, también al solicitar ejecución ampliada. No hay listener local en 27019/5004/5178/8081 y no se borró ni reemplazó `.local/mongodb`. Reintentar el arranque desde una terminal del host con permisos de red; no cambiar la URI ni crear una base sustituta.

## Reintento seguro al abrir avisos push — 16/10/2026

Se corrigió el control de deduplicación de respuestas push en Expo. Antes, la respuesta se añadía al conjunto de “ya atendidas” antes de consultar la incidencia, de modo que un error de conexión impedía volver a tocar esa misma notificación. `mobile/notificationOpen.cjs` ahora registra el push como atendido solo si el detalle autorizado, la lectura y la actualización de bandeja completan; los errores o un detalle obsoleto liberan la respuesta para reintentar. También se hace que el selector de duplicidad se reinicie cuando cambia la incidencia/categoría activa, para no conservar candidatos de otro caso. Avisos Expo ahora salta a la última página válida si una lectura reduce el total y deja fuera de rango la página visible; el helper tiene tres casos de prueba. Criterios en [avisos](../specs/features/avisos.md) y [panel administrativo](../specs/features/panel-administrativo.md), CP-70/71/76. Seis pruebas de apertura (push, selección obsoleta e ID incorrecto), tres de paginación, seis de cambios administrativos, 11 de sesión y seis del pipeline de imagen aprobaron; son 32 casos en cinco suites. También aprobaron `npm run typecheck --prefix mobile` y la exportación Expo para Android/iOS. No se probó entrega APNs/FCM ni recorridos en teléfono; siguen pendientes credenciales externas, build de desarrollo y pruebas físicas. Próximo paso: cerrar comportamiento funcional restante antes de iniciar la ronda final en iPhone/Android y atender luego los requisitos externos RNF-04/05/07 y push real. El ejecutor web CP-44 no pudo abrir su servidor en este entorno; no se registra como nueva verificación.

## Edición parcial y recuperación de conflicto en administración Expo — 16/10/2026

La gestión administrativa ahora compara el borrador con una base de la incidencia y envía solo lo que el administrador modificó: actualizar prioridad no vuelve a asignar al responsable ni genera un evento de asignación repetido. Al usar “Actualizar caso”, Expo adopta la nueva versión del servidor; conserva motivo, asignación/cuadrilla y prioridad solo cuando fueron modificados deliberadamente, y actualiza los campos no tocados. El selector de duplicados se remonta al cambiar incidencia/categoría. Seis pruebas aisladas, `npm run typecheck --prefix mobile`, cinco suites móviles (32 casos) y exportación Android/iOS aprobaron. El conflicto real entre sesiones y el recorrido completo del administrador requieren teléfono; la prueba web CP-44 sigue sin repetirse porque este entorno no abrió el servidor local.

## Paginación de avisos web después de leer — 16/10/2026

`NotificationsPage` ahora compara el total recibido con la página solicitada. Si una lectura individual o masiva dejó esa página fuera de rango, cambia a una página válida y consulta sus resultados; mantiene en memoria la respuesta anterior mientras muestra el estado de carga. El helper tiene tres casos de paginación web. Pasaron `npm run test:notice-pagination --prefix project`, ESLint dirigido y el build web. No se pudo ejecutar Firefox/API sintética en esta sesión por la restricción para abrir el servidor local; esa verificación continúa pendiente. CI ejecuta la suite nueva antes del build.

La apertura de avisos web ahora conserva la bandeja si falla marcar como leído. La secuencia queda detalle autorizado → marcar leído → navegar; un error en los dos pasos previos permanece visible y permite reintentar. El helper tiene cuatro pruebas de orden/fallos/detalle inválido; build web y ESLint dirigido pasaron. El fallo sintético 503 de lectura todavía necesita recorrido Firefox, ya agregado al verificador compartido pero no ejecutado en esta sesión.


## Protección ante cambios de selección al abrir avisos Expo — 16/10/2026

La bandeja Expo y la apertura desde push comparten ahora la carga autorizada del detalle antes de marcar el aviso leído. Si el usuario abrió otro caso mientras llegaba la respuesta anterior, o si la API devuelve un caso con ID distinto al aviso, se descarta esa respuesta y el aviso permanece sin leer. Seis pruebas de apertura, tres de paginación de avisos, seis de cambios administrativos, 11 de sesión y seis del procesamiento de fotos aprobaron (32 casos en cinco suites); también aprobaron el typecheck y la exportación Android/iOS. Esto no demuestra entrega APNs/FCM ni una prueba en teléfono. Continúa el orden acordado: cerrar comportamiento funcional verificable y dejar la ronda física para el final; luego resolver credenciales, infraestructura HTTPS, participantes y respaldos operativos pendientes del documento.


## Validación estricta de respuesta NSFWJS — 16/10/2026

La moderación falla de forma segura si NSFWJS no devuelve las cinco clases conocidas (`Drawing`, `Hentai`, `Neutral`, `Porn`, `Sexy`) una vez cada una, con probabilidades numéricas en el rango 0–1. Esto evita aprobar por error una foto ante una respuesta parcial o malformada; mantiene los umbrales de contenido ya acordados. Nueve pruebas unitarias sintéticas de moderación aprobaron. La primera repetición de integración recibió EPERM al abrir socket; después la suite se ejecutó con red local permitida y pasó 113/113, incluyendo rechazos y permisos con datos sintéticos. No se midió la precisión del modelo y no se usó la foto del usuario. Sigue pendiente evaluar falsos positivos/negativos con un conjunto autorizado y comprobar cámara/galería y envío en teléfonos al final de la ronda funcional.


## No marcar aviso con detalle incompleto o ajeno — 16/10/2026

Al abrir un aviso, web y Expo requieren un detalle con `_id` coincidente con la incidencia antes de marcarlo leído o navegar. Si llega `null`, un cuerpo vacío, falta el identificador o corresponde a otro caso, el aviso queda disponible y se muestra un error recuperable. Cuatro pruebas aisladas del helper cubren el orden de apertura, fallos del detalle/lectura y respuestas incompletas; pasaron también los tres casos de paginación y el build web. El recorrido Firefox/API sintética con detalle inválido y fallo 503 de lectura sigue pendiente por la restricción de red local.

## Validar contrato de bandeja de avisos Expo — 16/10/2026

Expo valida contadores y campos de cada aviso antes de reemplazar la bandeja. Una respuesta 2xx vacía o incompleta conserva el contenido previo, muestra un error recuperable y deja la acción de reintento. CP-81: cinco casos de bandeja, seis de apertura push, seis de cambios administrativos, seis de fotos y 11 de sesión aprobaron (34 en total); también pasaron typecheck y exportaciones Expo para iOS/Android. No sustituye la prueba del estado visual en teléfono. Próximo paso funcional: seguir revisando contratos entre API y clientes; después ejecutar la ronda física iPhone/Android. CP-79, push real, HTTPS piloto, participantes RNF-05 y respaldos diarios RNF-07 siguen pendientes de dispositivo, credenciales, personas o infraestructura externa.

## Mensajes seguros ante tiempo agotado de API — 16/10/2026

Web ya aplicaba un límite de 15 s y Expo de 20 s. Ahora ambos separan `TimeoutError` de una desconexión común: al vencer una escritura, indican que el servidor pudo recibirla y piden consultar el estado antes de repetir; las consultas vencidas ofrecen reintento. No se limpia el formulario ni se rota la clave de idempotencia antes de confirmar el reporte. CP-82: tres pruebas unitarias por cliente, build web, typecheck móvil y exportaciones iOS/Android aprobaron. Falta forzar una respuesta realmente demorada/perdida y validar visualmente el borrador en navegador y teléfono. No se cambió la duración de los límites de red.

## Backoff al consultar recibos push — 16/10/2026

Se corrigió un bucle del worker API: si falla `getReceipts`, antes el ticket seguía vencido y el proceso volvía a consultar cada 15 segundos. Ahora registra un contador y error separado del envío, aplica backoff de 30 s a 1 h y no vuelve a consultar tickets pasadas 23 h; estos se marcan como recibo no disponible, no como entrega confirmada. Cinco pruebas aisladas con jobs simulados aprobaron: backoff, falla seguida de recibo positivo, token inválido y vencimiento con proveedor indisponible. CP-89 ejecutó después la suite de cierre completa (29/29), incluida la prueba integrada con Mongo del reintento y el recibo positivo. El montaje de test se corrigió para que el trabajo estuviera dentro de su ventana de consulta. APNs/FCM y entrega física continúan pendientes externos (CP-71/83).

## Validar manifiesto antes de restaurar respaldos — 16/10/2026

La restauración ahora valida el manifiesto completo antes de crear colecciones: base de origen/destino, versión, fecha, nombres únicos, documentos e índices. Esto evita dejar una restauración parcial cuando una entrada posterior está mal formada. Dos pruebas aisladas verificaron manifiestos válidos e inválidos y que no se inicia ninguna escritura ante un error en una colección posterior; la suite unitaria del backend y chequeos de sintaxis aprobaron (CP-84). No sustituye una restauración Mongo persistente ni demuestra la operación diaria, retención, RPO/RTO o recuperación en infraestructura de piloto; esas evidencias siguen pendientes externas. Próximo paso funcional: revisar las brechas locales de RF/RNF y registrar cada cambio en su especificación antes de implementarlo; la ronda iPhone/Android queda para el final.

## Limpiar salida tardía del conversor de fotos Expo — 16/10/2026

El timeout de 30 segundos ya devolvía el control del formulario, pero una conversión nativa que terminara más tarde podía dejar su JPEG temporal en caché. Ahora se observa el resultado tardío y se elimina el temporal; la URI original está protegida y las conversiones dentro de plazo no activan limpieza tardía. Ocho pruebas de pipeline, typecheck móvil y exportaciones Expo iOS/Android aprobaron (CP-85). Esto no verifica cámara/galería, rendimiento ni envío en el iPhone/Android; se mantiene pendiente el recorrido físico al final de la ronda funcional.

## Paginación autoritativa de avisos en API — 16/10/2026

La ruta de avisos ahora rechaza parámetros de página no enteros, menores que uno o fuera del rango seguro; consulta de base no inicia en esos casos. Si el total cambia y la solicitud queda más allá del final, responde con la última página disponible, y una bandeja vacía queda en página uno. Cinco pruebas del handler real con modelos Mongo simulados cubren página inicial, límite, vacío, filtro de no leídos y entradas inválidas; backend unitario completo pasó (CP-86). CP-89 ejecutó la suite de cierre en MongoMemoryServer temporal: **29/29**, con ajuste a última página, bandeja vacía, rechazo de parámetros inválidos y reintentos de recibo. El proveedor push fue simulado. La interrupción/recuperación visual del sondeo Expo y la recepción push real siguen pendientes para la última ronda física y configuración externa.

## Contrato completo de avisos en web y Expo — 16/10/2026

CP-87 corrige la validación de respuestas exitosas de la bandeja en ambos clientes. Web ya no trata el JSON del servidor como confiable por un cast TypeScript: verifica conteos, página, tamaño, elementos, identificadores, título y cuerpo no vacíos, estado, fechas y `readAt` antes de cambiar la vista. Expo aplica la misma validación y exige que la página respondida coincida con la solicitada tras el ajuste al rango. Una respuesta 2xx incompleta o incoherente produce un error recuperable y no sustituye la bandeja anterior. Pasaron 2 pruebas web, 5 pruebas Expo, typecheck móvil, build web y exportación Expo para iOS/Android. Esto verifica parsers y compilación, no la retención visual ante fallo, la sincronización automática en teléfono ni el servicio HTTP integrado. Próximo trabajo: revisar el siguiente criterio RF/RNF sin evidencia automatizada local; dejar recorrido iPhone/Android, push real y despliegue para la fase final.

## Acceso directo a tareas filtradas desde el panel técnico Expo — 16/10/2026

CP-88 resuelve la falta de respuesta perceptible en las tarjetas “Asignadas” y “En atención”: además de aplicar el filtro y limpiar la búsqueda, desplaza al usuario hasta la bandeja para que vea los resultados o el estado vacío con la opción de volver a todas. Se añadió una indicación accesible para lectores de pantalla. Typecheck y exportación iOS/Android aprobaron. La interacción reportada aún debe comprobarse con una cuenta técnica en iPhone/Android; no se cuenta la compilación como prueba táctil.

## Exportar clientes Expo en CI — 16/10/2026

CP-90 añadió ESLint web y `npm run build --prefix mobile` al workflow para que cada push/PR compruebe calidad web y exporte bundles iOS/Android. Los criterios quedaron en [verificación continua](../specs/features/verificacion-continua.md). Las suites backend unitarias/integración/cierre/almacenamiento/restauración/persistencia, web y Expo; ESLint (0 errores, 6 advertencias Fast Refresh), build web, typecheck y export iOS/Android pasaron localmente. El 16/10 el PR #1 pasó instalación limpia desde lockfiles, todas las suites backend/web/Expo, ESLint, build web, typecheck y exportaciones iOS/Android en GitHub Actions. Evidencia de recuperación: `docs/evidencias/recuperacion-20261016T184614Z.json`. El pipeline no acredita instalador, operación táctil, push externo ni metas diarias de respaldo.
