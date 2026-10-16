# Reporte ciudadano breve

**Estado:** implementado y verificado en API; cliente móvil pendiente de repetir en iPhone

## Problema y resultado esperado

El usuario pudo guardar un reporte en iPhone 17, pero el formulario exigía una descripción de al menos 20 caracteres. Pidió que título y descripción sean obligatorios con un mínimo de 10 caracteres cada uno. El ciudadano debe poder reportar con textos breves y claros, foto, categoría y punto confirmado.

## Reglas

- El título es obligatorio, con 10 a 120 caracteres después de quitar espacios de los extremos. Se guarda recortado.
- La descripción es obligatoria, con 10 a 1000 caracteres después de quitar espacios de los extremos.
- Categoría activa, entre una y tres fotos válidas (PNG/JPEG/WebP, máximo 5 MB cada una) y ubicación dentro de la cobertura siguen siendo obligatorias.
- Web y Expo permiten adjuntar de una a tres fotos, quitarlas antes del envío y respetar 5 MB por archivo. En Expo se añade una imagen por cada apertura de cámara/galería para evitar picos de memoria.
- En Expo, cámara/galería nativas se abren sin superponer el modal bloqueante de la app ni generar Base64 al seleccionar. El formulario conserva el URI local y muestra una ficha ligera del adjunto; el archivo se lee/convierte a Base64 al enviar, de forma secuencial, con modal de espera y límite de 5 MB. Una imagen no disponible, incompatible o demasiado grande muestra un error y deja la app operable.
- En Expo, seleccionar una foto no inicia una descarga de iCloud en segundo plano ni monta la imagen original de alta resolución dentro del formulario. Cada adjunto se representa con una ficha ligera y una acción para retirarlo; el URI original se conserva para el envío. La opción del selector que controla descargas de red se establece explícitamente como desactivada. Esto evita que la decodificación de una foto de muchos megapíxeles congele toda la interfaz.
- Antes de codificar fotos para la API, Expo reduce cada archivo local a un tamaño de imagen adecuado para evidencia urbana y lo convierte a JPEG con compresión; procesa las fotos una a una, confirma que el resultado siga dentro de 5 MB y nunca mantiene las tres versiones originales en Base64 al mismo tiempo. Si el procesador falla, conserva las URI originales y permite reintentar o quitar el adjunto.
- Web y móvil explican estas reglas antes del envío; la API valida igual y no acepta título de tipo incorrecto.

## Estados de carga y confirmación

- Al enviar, web y Expo muestran un modal bloqueante con indicador de actividad y texto breve; no se permite iniciar otro envío mientras la solicitud está en curso.
- Al cargar o actualizar las categorías en web, se informa la espera con un modal y se evita repetir la consulta.
- Al confirmar el guardado, ambos clientes muestran un modal de éxito con una explicación corta y acciones claras para consultar reportes o crear otro.
- El modal de éxito no muestra el identificador interno ni las coordenadas. No usa el mensaje «Reporte enviado».
- Si el servidor rechaza el envío o falla la conexión, el modal de carga se cierra, los datos del formulario se conservan y se presenta el error para corregir o reintentar.
- Las operaciones bloqueantes de Expo usan el mismo patrón modal; errores y avisos no bloqueantes conservan su presentación actual.

## Criterios de aceptación

1. Con título y descripción de 10 o más caracteres, categoría, entre una y tres fotos y punto válido, la API guarda el reporte y devuelve el título recortado.
2. Con título o descripción de 9 caracteres, la API devuelve 400 y ambos clientes muestran una indicación comprensible.
3. Un título vacío, de más de 120 caracteres o de otro tipo se rechaza.
4. La vista previa web muestra el texto escrito o el marcador de título pendiente; nunca inventa uno.
5. Durante el envío, web y Expo muestran una sola confirmación visual de carga y desactivan acciones repetidas.
6. Tras guardar, ambos clientes ocultan identificador y coordenadas, confirman que el reporte quedó registrado y ofrecen consultar los reportes o crear otro.
7. Ante un fallo de envío, se cierra la carga, se conserva el formulario y se muestra el error accionable.
8. Al cargar o actualizar categorías web, se usa el modal de carga y el botón de actualización queda bloqueado hasta completar la consulta.
9. Web y Expo permiten adjuntar de una a tres fotos de hasta 5 MB cada una; las vistas previas web y las fichas Expo permiten retirar una y añadir otra antes de enviar.
10. El envío transmite todas las fotos elegidas en `images`; el servidor recibe el mismo límite de una a tres imágenes y conserva el reporte ante error de conexión para reintentar.
11. En Expo, abrir cámara/galería no muestra un modal bloqueante de la app ni solicita Base64 al selector. Al regresar, la ficha del adjunto conserva el URI y el formulario sigue respondiendo; al enviar, lee y convierte fotos de una en una con espera visible y valida formato/tamaño antes de llamar a la API.
12. Antes de persistir, la API analiza todas las fotos de un reporte y la evidencia añadida por un técnico. El contenido sexual explícito se rechaza en el servidor, incluso si se omite la validación de web o Expo.
13. Si el analizador falla o no puede interpretar una imagen, la API no lo considera una aprobación: no guarda fotos ni cambios parciales y devuelve un error recuperable. Los clientes conservan textos y fotos para corregir o reintentar.
14. Una foto rechazada no llega a GridFS ni al historial; la respuesta es clara y no expone puntuaciones internas ni etiqueta al usuario.
15. Verificar imágenes permitidas, explícitas, ambiguas y fallo del analizador con fixtures sintéticos y un clasificador sustituible en pruebas. No se deben enviar imágenes reales de vecinos a proveedores externos durante los tests.
16. Rechazar también predicciones `Sexy` desde 0,35: el reporte del usuario confirmó que una imagen de desnudez fue aceptada bajo la regla actual que solo mira `Porn/Hentai`. Mantener `Porn/Hentai` con bloqueo desde 0,70 y rechazo de incertidumbre desde 0,45. Probar el umbral y el rechazo por la API en pruebas sintéticas; no inspeccionar ni conservar la foto del reporte del usuario.
17. Verificar en navegador el flujo web completo con API simulada: espera de categorías y envío, bloqueo de doble clic, campos/categoría/foto/ubicación obligatorios, confirmación sin ID, y rechazo que conserva texto/foto para reintentar; revisar el carrusel y que no haya overflow a 390 px.
18. En Expo, elegir desde galería una foto almacenada localmente y una foto que dependa de iCloud no debe congelar la app. Las fotos seleccionadas se muestran como adjuntos ligeros sin decodificar la resolución original; la app conserva sus URI, permite quitarlas y sigue respondiendo a navegación y controles.
19. Si la lectura local de una foto no responde, Expo deja de mostrar el modal de envío después de 30 segundos, informa que no pudo preparar el archivo y conserva el formulario/URI para reintentar o retirar la foto. No inicia la petición si la preparación quedó incompleta.
20. Si una respuesta exitosa del servidor está vacía, no contiene JSON válido o no incluye el código del reporte, web y Expo no anuncian el reporte como guardado: muestran un error recuperable y conservan los campos, adjuntos, ubicación y clave de operación para consultar/reintentar sin crear un duplicado. El mensaje genérico de respuesta ilegible no debe asegurar que una operación se guardó ni que se conservaron datos que el cliente no mantiene.
21. Consultar una incidencia y sus fotografías/evidencias requiere sesión y autorización sobre ese caso; en respuestas 401/403 no se incluyen bytes, referencias GridFS ni historial. No existe una ruta pública independiente para descargar archivos.
22. Al preparar cada foto en Expo para un reporte o una intervención, se reduce su resolución y se comprime a JPEG antes de Base64; se mantiene el límite API de 5 MB, se procesa secuencialmente y un error recuperable no elimina el borrador ni bloquea navegación.
23. La lógica de preparación debe probar, sin APIs nativas, que mantiene la proporción y no aumenta fotos pequeñas, cambia al perfil liviano si el primer JPEG supera 5 MB, elimina cada temporal anterior y limpia el último temporal aun si la segunda conversión falla; nunca debe borrar la URI original seleccionada.
24. La API solo acepta una respuesta de moderación completa del clasificador NSFWJS: las cinco clases conocidas deben aparecer una vez cada una y sus probabilidades numéricas deben estar entre 0 y 1. Una predicción ausente, duplicada, desconocida o fuera de rango se trata como análisis no disponible, sin persistir fotos ni cambios parciales.
25. Si se agota el tiempo de espera al enviar un reporte, web y Expo conservan el formulario, las fotos, la ubicación y la misma clave de operación; informan que el resultado puede ser incierto y permiten consultar “Mis reportes” antes de reintentar. No repiten automáticamente una operación que pudo guardarse.
26. Si una conversión nativa vence el tiempo de espera y el sistema operativo termina después, se elimina el archivo temporal generado al completarse; nunca se elimina ni modifica el URI original seleccionado. Una conversión que termina dentro del plazo sigue limpiando sus temporales al aceptar, rechazar o fallar.
27. Antes de clasificar o persistir cada foto, la API rechaza imágenes animadas y archivos cuya imagen decodificada exceda 100 megapíxeles. Aplica el límite también durante la decodificación, devuelve un error recuperable y no deja archivos ni cambios parciales. Las imágenes estáticas dentro del límite siguen el análisis de contenido habitual.
28. Expo bloquea de forma síncrona una segunda apertura de cámara/galería mientras el selector anterior siga activo, incluso ante toques rápidos antes del siguiente render. Al cancelar, seleccionar o fallar, libera el bloqueo; los botones quedan disponibles y el formulario conserva sus adjuntos.
29. Al elegir una foto, Expo no la recomprime ni convierte durante la selección: solicita la representación original con calidad 1, sin Base64 y, en iOS, con modo `current`. La conversión a JPEG ocurre una sola vez al enviar, conserva el límite de 5 MB del archivo adjunto y admite HEIC/HEIF de iPhone como fuente que se convierte localmente.

## Validación de contenido de imágenes

El análisis se ejecuta en la API para reportes ciudadanos y evidencias de intervención, después de validar formato/tamaño y antes de guardar en GridFS o modificar el reporte. Cubre solicitudes web, Expo y directas. La API acepta imágenes estáticas de hasta 100 megapíxeles; rechaza imágenes animadas y limita la decodificación para evitar archivos con dimensiones desproporcionadas. NSFWJS local bloquea clases Porn/Hentai desde 0,70 y también rechaza resultados de esas clases desde 0,45 por ser inciertos; además rechaza la clase `Sexy` desde 0,35, configurable mediante `IMAGE_MODERATION_SEXY_THRESHOLD`. Los otros umbrales se ajustan con `IMAGE_MODERATION_BLOCK_THRESHOLD` y `IMAGE_MODERATION_REVIEW_THRESHOLD`. Otros resultados pasan. Si hay error o indisponibilidad, falla de forma recuperable sin persistencia parcial. Las fotos no salen del servidor. El clasificador puede equivocarse; revisar falsos positivos y negativos con fotos de prueba legítimas y sintéticas antes de desplegar.

**Verificación:** La integración API más reciente pasó **115/115** el 16/10 en Mongo temporal, incluyendo moderación de `Sexy`, CP-77 y CP-92. Las 13 pruebas unitarias de moderación exigen las cinco clases válidas, rechazan imágenes animadas o superiores a 100 MP y cubren predicciones inválidas, explícitas e indisponibilidad; toda la suite unitaria backend aprobó. CP-92 verifica rechazo antes de crear reporte o avance parcial; no se usó la foto privada del usuario ni se midió precisión visual. El usuario probó CP-64 y reportó que cámara y galería bloqueaban toda la app; CP-65 no resolvió el problema. La revisión del código instalado `expo-image-picker` 57.0.20 mostró que calidad menor que 1 evita la ruta rápida iOS y transforma la foto en el propio selector. CP-95 ahora solicita calidad 1, representación `current` y sin Base64; acepta HEIC/HEIF como fuente y deja la conversión JPEG al pipeline de envío, con 5 MB como máximo final. Ocho suites móviles (43 casos), typecheck y exportaciones Expo iOS/Android aprobaron. CP-68 conserva fichas ligeras y no descarga iCloud; CP-85 limpia temporales tardíos y CP-94 impide abrir selectores en paralelo. Esto corrige la transcodificación anticipada detectada, pero la cámara/galería, envío y navegación reales aún deben probarse en iPhone/Android para confirmar que el congelamiento reportado quedó resuelto. También falta comprobar el modal de envío en estado lento/error y repetir moderación en la instancia Expo/API activa. La precisión del modelo requiere un conjunto autorizado; fixtures y decisiones de moderación automatizadas son sintéticos.
