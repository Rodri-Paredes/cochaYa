# Entorno local de demostración

## Alcance

El lanzador `docs/start-local.cjs` prepara la base MongoDB persistente de demostración, la API y la web en los puertos locales acordados. El Metro/QR de Expo Go se inicia por separado con la IP LAN configurada para el teléfono.

## Criterios verificables

- El lanzador espera una respuesta de preparación de MongoDB, API y web; no usa una pausa fija como prueba de disponibilidad.
- Si MongoDB ya responde en el puerto de demo, el lanzador solo lo reutiliza si confirma que usa el directorio `.local/mongodb` esperado. Si la instancia pertenece a otro directorio o no puede identificarse, el proceso se detiene con un mensaje claro; nunca la mata ni conecta la demo a datos ajenos.
- Si API o web cochaYa! ya responden en sus puertos, el lanzador las reutiliza y no crea instancias duplicadas. Si el puerto responde con otro servicio, informa el conflicto y no lo termina.
- La API informa una huella opaca del código de backend cargado. El lanzador solo reutiliza la instancia cuando coincide con el código actual; si es una versión antigua o no tiene huella, indica que se debe cerrar desde su lanzador propietario y volver a iniciar. No termina automáticamente procesos preexistentes ni oculta la condición desactualizada.
- Al cerrar con Ctrl+C o SIGTERM, solo termina los procesos que creó en esa ejecución; servicios preexistentes siguen activos.
- La base, sus logs y la clave JWT permanecen bajo `.local/`, excluidos de Git; iniciar la demo no borra ni reinicializa la base.
- Los puertos de MongoDB/API/web se pueden configurar para ejecutar una instancia aislada sin interferir con la demo activa; deben ser puertos válidos y distintos. La ruta de estado también se puede redirigir a una carpeta privada para pruebas; los valores predeterminados conservan `.local/` y los puertos habituales. El directorio de estado y el directorio Mongo deben ser directorios reales sin enlaces simbólicos y conservar permisos 0700; en la ruta predeterminada se estrechan los permisos de carpetas existentes, mientras que una ruta personalizada existente con permisos abiertos se rechaza. La clave JWT debe ser un archivo regular sin enlace simbólico, creada o protegida con permisos 0600.
- La lógica de reconocimiento de respuestas de MongoDB, API y Vite puede validarse sin iniciar servicios ni tocar `.local/`.
- En una carpeta de estado temporal, el lanzador arranca MongoDB/API/web desde cero y al recibir SIGTERM termina solo sus hijos. Si el puerto de API pertenece a otro servicio, informa el conflicto, no lo termina y limpia únicamente MongoDB que él inició.

## Verificación

CP-116 (17/10/2026): la respuesta de la API informa una huella SHA-256 del código de runtime y manifiestos de dependencia, sin incluir `.env`, datos locales ni secretos. El lanzador la compara con el backend actual antes de reutilizar; si la API cochaYa! no tiene huella o no coincide, informa que está desactualizada y conserva el proceso porque no es su propietario. Pruebas de contrato 5/5, ciclo de lanzador 6/6 (incluye API vieja preservada y Mongo temporal propio cerrado), 8/8 suites unitarias backend e integración API 138/138. La API activa coincidió con el código actual y una segunda ejecución del lanzador reutilizó Mongo/API/Vite sin duplicarlos. GitHub Actions completo pasó para CP-116 ([run 39049316451](https://github.com/Rodri-Paredes/cochaYa/actions/runs/39049316451)). Evidencia: [CP-116](../../docs/evidencias/2026-10-17/runtime/api-fingerprint.json).

El 16/10 pasaron 3 contratos aislados. CP-99 probó en carpetas/puertos temporales el arranque en frío de MongoDB/API/web, respuestas HTTP 200, ajuste de carpetas `.local` de prueba a 0700 y clave JWT existente a 0600, cierre de los tres hijos con SIGTERM, preservación de un servicio ajeno, rechazo de puertos repetidos y rechazo de rutas personalizadas abiertas/simbólicas sin modificar destinos. Las 5 pruebas locales y el workflow completo de GitHub Actions aprobaron ([CI CP-99](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38963014055)). No se usaron ni cambiaron datos de la demo real. La prueba de teléfono y la configuración LAN de Expo Go siguen fuera de este criterio.
