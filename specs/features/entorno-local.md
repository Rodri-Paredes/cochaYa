# Entorno local de demostración

## Alcance

El lanzador `docs/start-local.cjs` prepara la base MongoDB persistente de demostración, la API y la web en los puertos locales acordados. El Metro/QR de Expo Go se inicia por separado con la IP LAN configurada para el teléfono.

## Criterios verificables

- El lanzador espera una respuesta de preparación de MongoDB, API y web; no usa una pausa fija como prueba de disponibilidad.
- Si MongoDB ya responde en el puerto de demo, el lanzador solo lo reutiliza si confirma que usa el directorio `.local/mongodb` esperado. Si la instancia pertenece a otro directorio o no puede identificarse, el proceso se detiene con un mensaje claro; nunca la mata ni conecta la demo a datos ajenos.
- Si API o web cochaYa! ya responden en sus puertos, el lanzador las reutiliza y no crea instancias duplicadas. Si el puerto responde con otro servicio, informa el conflicto y no lo termina.
- Al cerrar con Ctrl+C o SIGTERM, solo termina los procesos que creó en esa ejecución; servicios preexistentes siguen activos.
- La base, sus logs y la clave JWT permanecen bajo `.local/`, excluidos de Git; iniciar la demo no borra ni reinicializa la base.
- Los puertos de MongoDB/API/web se pueden configurar para ejecutar una instancia aislada sin interferir con la demo activa; deben ser puertos válidos y distintos. La ruta de estado también se puede redirigir a una carpeta privada para pruebas; los valores predeterminados conservan `.local/` y los puertos habituales. El directorio de estado y el directorio Mongo deben ser directorios reales sin enlaces simbólicos y conservar permisos 0700; en la ruta predeterminada se estrechan los permisos de carpetas existentes, mientras que una ruta personalizada existente con permisos abiertos se rechaza. La clave JWT debe ser un archivo regular sin enlace simbólico, creada o protegida con permisos 0600.
- La lógica de reconocimiento de respuestas de MongoDB, API y Vite puede validarse sin iniciar servicios ni tocar `.local/`.
- En una carpeta de estado temporal, el lanzador arranca MongoDB/API/web desde cero y al recibir SIGTERM termina solo sus hijos. Si el puerto de API pertenece a otro servicio, informa el conflicto, no lo termina y limpia únicamente MongoDB que él inició.

## Verificación

El 16/10 pasaron 3 contratos aislados: directorio Mongo esperado, identidad de API y HTML Vite (incluido el query de recarga que añade Vite al módulo de entrada). CP-99 probó en carpetas/puertos temporales el arranque en frío de MongoDB/API/web, respuestas HTTP 200, ajuste de carpetas `.local` de prueba a 0700 y clave JWT existente a 0600, cierre de los tres hijos con SIGTERM, preservación de un servicio ajeno, rechazo de puertos repetidos y rechazo de una ruta personalizada abierta sin modificarla. Las 4 pruebas locales pasaron; no utilizaron ni cambiaron la demo real. El resultado de CI queda pendiente hasta completar el workflow. La prueba de teléfono y la configuración LAN de Expo Go siguen fuera de este criterio.
