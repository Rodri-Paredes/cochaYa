# cochaYa!

Sistema académico de reporte y seguimiento de mantenimiento de áreas públicas en Cochabamba, Bolivia. Web React/Vite, API Express/Mongoose y cliente React Native/Expo para ciudadanos y técnicos. No es un servicio municipal oficial. Los registros `[DEMO]` y las cuentas del seed son sintéticos.

## Requisitos

Node.js ≥22.13 (verificado con 24.14.1), npm (verificado con 11.11.0) y MongoDB (verificado con 8.2.6). El cliente utiliza Expo SDK 57, React 19.2.3 y React Native 0.86.3. Web utiliza React 18/Vite 5. Las versiones exactas instaladas están en los tres `package-lock.json`.

MongoDB puede ser una instalación local o el contenedor descrito en `compose.yaml`:

```bash
docker compose up -d mongodb
```

Este comando no se ejecutó durante la revisión: se utilizó un proceso MongoDB local con archivos propios en `/tmp/cochacity-db`, puerto 27019. El volumen del contenedor conserva datos al reiniciar. El sistema no cambia silenciosamente a almacenamiento temporal si MongoDB falla.

## Instalación limpia y arranque

Desde la raíz del proyecto, instala cada componente:

```bash
npm ci --prefix backend
npm ci --prefix project
npm ci --prefix mobile
```

Copia los ejemplos solo cuando no exista configuración; conserva tus archivos existentes:

```bash
cp -n backend/.env.example backend/.env
cp -n project/.env.example project/.env
cp -n mobile/.env.example mobile/.env
```

Configura `backend/.env` con `MONGODB_URI=mongodb://127.0.0.1:27017/cochacity_demo`, `PORT=5000`, un `JWT_SECRET` propio de al menos 16 caracteres, `TEST_MEMORY_DB=false` y `SEED_DEMO=false`. No imprimas ni compartas `.env`.

La API analiza cada foto localmente con NSFWJS antes de guardarla: una vista general, cuatro cuadrantes y el centro. Bloquea las clases Porn/Hentai desde 0,70, rechaza también sus resultados dudosos desde 0,45 y rechaza la clase `Sexy` desde 0,35. Los umbrales son configurables con `IMAGE_MODERATION_BLOCK_THRESHOLD`, `IMAGE_MODERATION_REVIEW_THRESHOLD` y `IMAGE_MODERATION_SEXY_THRESHOLD`. Si el modelo falla, el reporte o avance no se guarda. El clasificador ayuda a filtrar contenido explícito, pero no detecta todo y puede producir falsos positivos; revisar antes del piloto.

Ejecuta el seed de forma explícita. Esta variante garantiza utilizar la URI local aunque ya exista otra en `.env`:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/cochacity_demo TEST_MEMORY_DB=false npm run seed --prefix backend
```

El seed conserva cuentas e incidencias existentes y puede repetirse sin duplicar sus cuatro registros. Rechaza host remoto o bases que no se llamen `cochacity_demo...`/`cochacity_test...`. No elimina ni restablece contraseñas existentes.

Arranca en terminales separadas:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/cochacity_demo TEST_MEMORY_DB=false SEED_DEMO=false npm start --prefix backend
```

```bash
VITE_API_URL=http://localhost:5000/api npm run dev --prefix project -- --host 0.0.0.0 --port 5173 --strictPort
```

Abre `http://localhost:5173`. Las variables Vite/Expo son públicas; nunca contienen JWT_SECRET ni la URI de MongoDB. Si cambias una URL, reinicia el cliente.

Para Expo, configura `mobile/.env` con `EXPO_PUBLIC_API_URL=http://IP_LAN_DEL_EQUIPO:5000/api`. Teléfono y equipo deben compartir red. `localhost` en el teléfono identifica al teléfono; el emulador Android normalmente alcanza al host en `10.0.2.2`.

```bash
npm start --prefix mobile
```

Usa Expo Go de la App Store (SDK 57) para probar la bienvenida móvil, registro, ubicación, fotografía, mapa, historial y atención técnica en el iPhone. La bienvenida y la landing web muestran un mapa Leaflet con cuatro incidencias sintéticas `[DEMO]` del seed; el panel móvil muestra los reportes reales autorizados de la cuenta. Tras iniciar sesión, la bienvenida queda accesible mediante “Ver presentación de cochaYa!” en el panel. La entrega push requiere una compilación de desarrollo de cochaYa!, un ID de proyecto EAS y credenciales APNs/FCM; Expo Go solo permite revisar los avisos internos. Se exportaron los bundles Android/iOS con SDK 57, pero aún falta completar el recorrido en dispositivos y generar un paquete instalable. Referencia: [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/).

Los mapas y los nuevos reportes se limitan a la zona urbana de demostración de Cochabamba (latitud -17.46 a -17.33; longitud -66.23 a -66.09). Es una cobertura rectangular operativa, no un límite municipal oficial. La API también rechaza coordenadas fuera de ella.

## Cuentas y recorrido de revisión

Contraseña inicial para las tres cuentas de demostración: `password123`. Solo se crean en bases locales de demo/pruebas. El registro público siempre crea un ciudadano; seleccionar un rol en login solo autocompleta una cuenta demo, no cambia permisos.

El nombre visible es **cochaYa!**. Las cuentas de demostración, identificadores de paquete y nombres internos `cochacity_*` se conservan para mantener la compatibilidad de los datos existentes.

| Rol | Correo demo |
|---|---|
| Ciudadano | maria.garcia@email.com |
| Administrador | admin@cochacity.bo |
| Técnico | carlos.mendoza@cochacity.gov |

1. Ciudadano: entrar, escribir un título de 10–120 caracteres y una descripción de 10–1000 caracteres, seleccionar categoría, adjuntar PNG/JPEG/WebP y confirmar el punto. Consultar coincidencias a 30 m antes del envío. La confirmación contiene el código MongoDB único.
2. Cerrar sesión y entrar como administrador. Buscar el reporte, escribir motivo, asignar al técnico activo individualmente o dentro de una cuadrilla y establecer prioridad.
3. Entrar como técnico. Seleccionar tarea, iniciar, guardar avances con observación/foto, y finalizar con observación y evidencia.
4. Administrador: verificar detalle/historial, escribir motivo y pulsar Cerrar incidencia.
5. Ciudadano: abrir Mis reportes, seleccionar el caso y revisar cronología y evidencias.

`pending → in_progress → resolved → closed` representa recibido → en proceso → finalizado por técnico → validación administrativa. El Word finaliza técnicamente en `resolved`; el paso administrativo adicional se conserva y se explica en [estado de entrega](docs/ESTADO-ENTREGA.md). Rechazo y duplicidad motivados son decisiones administrativas desde recibido, sin borrar información.

Las nuevas fotos se almacenan en GridFS; los documentos guardan referencias. La consulta autorizada mantiene el formato de imágenes usado por web y móvil y sigue leyendo fotografías anteriores.

## Pruebas y evidencias

```bash
npm run typecheck --prefix project
npm run build --prefix project
npm run typecheck --prefix mobile
npm run build --prefix mobile
npm run test:unit --prefix backend
npm run test:integration --prefix backend
npm run test:storage --prefix backend
```

La integración inicia **su propia base MongoDB temporal aislada**, puerto API 5100, y limpia sus procesos al terminar. No usa la URI habitual ni producción. Puede descargar el binario MongoDB la primera vez: necesita internet y permiso para abrir puertos. Las exportaciones Expo producen bundles en `mobile/dist`, no paquetes instalables.

Para probar persistencia después de reiniciar API, con MongoDB local disponible:

```bash
PERSISTENCE_TEST_URI=mongodb://127.0.0.1:27017/cochacity_test_persistence npm run test:persistence --prefix backend
```

La prueba usa una base local exclusiva, puerto API 5101, y conserva los registros sintéticos para inspección. La suite de integración y el recorrido visual verifican distintos niveles; no se declara cobertura porcentual.

Las capturas y el registro `recorrido-visual.json` están en [docs/evidencias](docs/evidencias); la matriz contiene resultados esperados, observados y comandos. Las imágenes de 390 px son **web responsive**, no evidencia de Android/iOS nativo. Los cuatro PNG previos se conservaron como antecedentes; las evidencias nuevas se identifican en la matriz.

Para repetir capturas, inicia la API/web locales, abre Chrome con depuración remota en un perfil exclusivo y ejecuta el script desde la raíz:

```bash
google-chrome --headless=new --no-sandbox --disable-gpu --remote-debugging-port=9223 --user-data-dir=/tmp/cochacity-chrome http://localhost:5173/login
```

```bash
EVIDENCE_API_URL=http://127.0.0.1:5000/api EVIDENCE_WEB_URL=http://127.0.0.1:5173 node docs/capture-evidence.mjs
```

Para capturar también los catálogos y la atención por cuadrilla:

```bash
EVIDENCE_API_URL=http://127.0.0.1:5000/api EVIDENCE_WEB_URL=http://127.0.0.1:5173 node docs/capture-catalogs.mjs
```

El perfil y modo sin sandbox son exclusivamente para la captura local headless; no uses ese perfil para navegación personal. El script rechaza URLs API remotas, opera con cuentas demo, registra una incidencia sintética mediante formularios, verifica los mensajes y guarda capturas reales. Bloquea solo la API para CP-15 y restaura la conexión. La evidencia adjunta está marcada como sintética. Se utiliza el navegador que escucha en 9223.

## Reiniciar solo la demostración local

No hace falta eliminar información. Detén API/web, elige una base nueva `cochacity_demo_revision2` en la URI, ejecuta el seed y vuelve a arrancar con esa misma URI. La base anterior permanece intacta. `docker compose down` detiene el contenedor sin borrar el volumen; no uses `down -v` para un reinicio habitual.

## MongoDB externo y errores frecuentes

Para una base externa configura `MONGODB_URI` con la URI proporcionada por su servicio, solo en `backend/.env`; la API admite esa conexión. El seed demo rechaza conexiones remotas deliberadamente. No se conectó ni se probó una base externa en esta revisión. El administrador puede crear y editar cuentas institucionales, categorías y cuadrillas desde Catálogos. Las contraseñas iniciales institucionales deben tener entre 8 y 72 caracteres; no se muestran después del alta.

- **API no inicia:** comprueba proceso MongoDB, puerto, URI y longitud JWT_SECRET. No se crea una base temporal automáticamente.
- **Error de conexión web:** revisa API y VITE_API_URL; los campos se conservan y puedes reintentar. CORS está habilitado para desarrollo.
- **Sesión vencida:** el JWT dura 15 min y se renueva con un token de 7 días si la sesión continúa activa. Si vence el token de renovación, vuelve a iniciar sesión. La recuperación por correo sigue pendiente.
- **Archivo rechazado:** usa PNG/JPEG/WebP válido, máximo 3 archivos de 5 MB por foto. HEIC/AVIF se deben convertir antes de adjuntar en web. Las firmas se validan en servidor; la demostración no incluye análisis antivirus.
- **Mapa sin fondo:** OpenStreetMap requiere red. Los reportes siguen persistidos; no se simula el mapa. GPS puede denegarse: marca y confirma el punto manualmente.
- **Puerto ocupado:** detén únicamente tu proceso de desarrollo o elige otro puerto y actualiza las URLs. No detengas servicios ajenos.
- **Expo no alcanza API:** usa IP LAN, comprueba firewall y reinicia Metro al cambiar `.env`.

## Alcance pendiente

El recorrido web, los catálogos y cuadrillas, avisos internos con lectura, indicadores con mapa de concentración/exportación CSV, renovación JWT y restauración aislada están verificados. Continúan pendientes la entrega push real a un teléfono, las pruebas físicas Android/iOS y la evaluación con participantes. La prueba de carga pasó en un MongoDB temporal local; sus cifras no describen la infraestructura de un piloto. Consulta [docs/ESTADO-ENTREGA.md](docs/ESTADO-ENTREGA.md) para el estado de cada requisito.

## Continuación y pruebas en dispositivos — 8 de octubre de 2026

Para iniciar una demostración local con base persistente exclusiva y cuentas sintéticas, desde la raíz ejecuta:

```bash
node docs/start-local.cjs
```

Arranca MongoDB en el puerto 27019, API en 5004 y web en 5178. Espera disponibilidad real y reutiliza servicios cochaYa! ya iniciados; solo considera vigente una API cuya huella de código coincida con el backend actual. Si detecta una API antigua, informa el estado y no la detiene porque pertenece a otro lanzador: ciérrala desde su terminal con Ctrl+C y vuelve a ejecutar `node docs/start-local.cjs`. Solo reconoce MongoDB si su directorio coincide con `.local/mongodb`; ante un servicio ajeno en un puerto ocupado, informa el conflicto y no lo detiene ni conecta la demo a esa base. Los servicios que el script inicia se cierran con Ctrl+C; los preexistentes permanecen activos. Datos, logs y clave local JWT permanecen en `.local/`; no borres esa carpeta para reiniciar. La pantalla web queda en `http://127.0.0.1:5178`; `PUSH_ENABLED` permanece apagado por defecto. Solo en una prueba controlada, con credenciales y teléfonos de prueba configurados, se puede iniciar con `PUSH_ENABLED=true node docs/start-local.cjs`. La API acepta la red local para que el teléfono pueda consultarla; usa esta configuración solo en un entorno de demostración confiable. Para Expo, sigue configurando la IP LAN vigente y Metro por separado.

Para una ejecución aislada, el lanzador admite `COCHAYA_MONGO_PORT`, `COCHAYA_API_PORT`, `COCHAYA_WEB_PORT` y `COCHAYA_LOCAL_STATE_DIR`. Los tres puertos deben ser enteros distintos entre 1024 y 65535. Las carpetas de estado y base deben tener permisos privados 0700 y la clave JWT queda protegida con 0600. En `.local/` el lanzador corrige permisos demasiado abiertos; una carpeta personalizada ya existente con permisos abiertos se rechaza sin modificarla. Los valores normales de la demo no cambian.

Para el iPhone o Android, conecta teléfono y equipo al mismo Wi‑Fi. La dirección actual de este equipo se mostró como `192.168.0.38`; verifica que siga vigente al iniciar. Ejecuta:

```bash
cd mobile
EXPO_PUBLIC_API_URL=http://192.168.0.38:5004/api npx expo start --go --lan --port 8081
```

Inicia sesión con la misma cuenta Expo en Expo CLI (`npx expo login --browser`) y en Expo Go del iPhone; [SDK 57 lo exige para proyectos de desarrollo en iOS](https://expo.dev/changelog/expo-go-57-login). En Expo Go, vuelve a Inicio y toca el avatar de la esquina superior derecha para entrar. Si aparece “logged in to Expo CLI ... but not signed in to Expo Go”, la sesión que falta es la del teléfono. Abre Expo Go y escanea el [QR de la sesión local](docs/evidencias/2026-10-08/QR-Expo-Go-iPhone.png), o abre `exp://192.168.0.38:8081`. Prueba con la cuenta ciudadana o técnica de la tabla anterior. La prueba con el teléfono todavía debe registrar resultado, modelo y versión real.

Las notificaciones internas se guardan por evento y admiten lectura. El envío push tiene cola, reintentos y consulta de recibos; el cliente presenta la notificación y abre el caso al tocarla. El proyecto `@rodriparedes/cochacity-demo` ya está enlazado. Sigue pendiente la entrega física porque faltan configurar APNs/FCM y probar las compilaciones de desarrollo. Revisa [Preparar notificaciones push reales](docs/PUSH-SETUP.md) para los pasos, sin guardar secretos en el repositorio. Expo Go SDK 57 no recibe push remoto; se necesita un cliente de desarrollo instalado. No confundas un ticket recibido por Expo con entrega final al dispositivo.

Pruebas adicionales:

```bash
npm run test:closure --prefix backend
npm run test:performance --prefix backend
npm run test:recovery --prefix backend
```

`test:performance` genera 10.000 incidencias sintéticas en MongoDB temporal y guarda medidas en `docs/evidencias/rendimiento-2026-10-07.json`. `test:recovery` crea un respaldo local temporal y restaura en otra base vacía; verifica historial, credenciales cifradas, índice geográfico y bytes GridFS. Para realizar un respaldo manual de una base demo real, **detén antes la API** y ejecuta:

```bash
BACKUP_WRITES_PAUSED=true BACKUP_DATABASE_URI=mongodb://127.0.0.1:27019/cochacity_demo_oct07 node backend/config/backup-runner.js backup .local/respaldo-2026-10-08.ejson
```

Para restaurar, elige una base local **vacía** con otro nombre `cochacity_test...`; el comando se niega a sobrescribir datos. El archivo incluye cuentas e imágenes y queda con permisos privados; guárdalo de forma segura.

La API también puede generar copias locales diarias. En `backend/.env`, activa `BACKUP_SCHEDULE_ENABLED=true`, conserva `BACKUP_SINGLE_PROCESS=true` y configura la carpeta privada `.local/backups` y una retención de 30 días. La ruta de respaldo se resuelve desde la raíz del repositorio. Solo funciona con Mongo local `cochacity_demo` o `cochacity_test*`, una instancia API y sin escritores externos. Mientras copia, la API rechaza temporalmente nuevas escrituras y espera las que ya estaban en curso. Las copias permanecen en el mismo host y se retienen localmente; esto no cumple por sí solo RNF-07 del piloto: siguen pendientes réplica fuera del host, supervisión y medición de recuperación/pérdida de datos en infraestructura representativa. La programación está desactivada por defecto.
