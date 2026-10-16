# Entorno local de demostración

## Alcance

El lanzador `docs/start-local.cjs` prepara la base MongoDB persistente de demostración, la API y la web en los puertos locales acordados. El Metro/QR de Expo Go se inicia por separado con la IP LAN configurada para el teléfono.

## Criterios verificables

- El lanzador espera una respuesta de preparación de MongoDB, API y web; no usa una pausa fija como prueba de disponibilidad.
- Si MongoDB ya responde en el puerto de demo, el lanzador solo lo reutiliza si confirma que usa el directorio `.local/mongodb` esperado. Si la instancia pertenece a otro directorio o no puede identificarse, el proceso se detiene con un mensaje claro; nunca la mata ni conecta la demo a datos ajenos.
- Si API o web cochaYa! ya responden en sus puertos, el lanzador las reutiliza y no crea instancias duplicadas. Si el puerto responde con otro servicio, informa el conflicto y no lo termina.
- Al cerrar con Ctrl+C o SIGTERM, solo termina los procesos que creó en esa ejecución; servicios preexistentes siguen activos.
- La base, sus logs y la clave JWT permanecen bajo `.local/`, excluidos de Git; iniciar la demo no borra ni reinicializa la base.
- La lógica de reconocimiento de respuestas de MongoDB, API y Vite puede validarse sin iniciar servicios ni tocar `.local/`.

## Verificación

El 16/10 pasaron 3 contratos aislados: directorio Mongo esperado, identidad de API y HTML Vite (incluido el query de recarga que añade Vite al módulo de entrada). Con los servicios de demo ya activos, el lanzador reconoció y reutilizó MongoDB, API y web; web, API y Metro respondieron HTTP 200. No creó procesos duplicados ni tocó datos. El paso de contrato también pasó en GitHub Actions. El arranque en frío y el rechazo de un servicio ajeno todavía requieren una sesión con los puertos libres. El lanzador no completa la prueba del teléfono ni la configuración LAN de Expo Go.
