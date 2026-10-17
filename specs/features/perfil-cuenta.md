# Perfil y seguridad de cuenta

Web y Expo permiten al ciudadano y al técnico consultar y actualizar su nombre, correo y rol. El correo y rol se muestran como información de la sesión y no se editan desde el cliente. La API autoriza modificar el nombre; para cambiar la contraseña exige la contraseña actual y valida un mínimo de ocho caracteres.

## Criterios de aceptación

- En Expo, el perfil es accesible desde la navegación autenticada, presenta nombre, correo y rol actual, y permite editar el nombre (2–100 caracteres).
- Los campos de contraseña quedan vacíos por defecto. Para cambiarla se requieren contraseña actual y nueva contraseña de al menos 8 caracteres.
- El guardado muestra un modal de espera, conserva los campos ante un error y actualiza los datos locales/sesión tras éxito.
- Al regresar al panel, el nombre visible y la cuenta corresponden a los datos guardados; no se muestra ni persiste la contraseña en la sesión.
- El perfil editable en Expo corresponde a ciudadanos y técnicos; la gestión administrativa móvil, cuando esté habilitada, se rige por [la especificación del panel administrativo](panel-administrativo.md).
- Un 2xx de inicio de sesión/registro solo crea sesión si trae token y token de renovación no vacíos, identificador, nombre, correo y rol permitido (`citizen`, `technician` o `admin`); el token de renovación usa el formato hexadecimal emitido por la API. Una respuesta incompleta o inválida no se persiste ni cambia la vista autenticada.
- Una respuesta inválida al renovar sesión se trata como sesión vencida: no se guarda un token vacío ni se conserva una sesión que el cliente no puede validar.
- Al reabrir web o Expo, la sesión restaurada pasa por la misma validación del contrato antes de habilitar pantallas autenticadas; una sesión incompleta o corrupta se elimina y solicita iniciar sesión otra vez.
- Cerrar sesión limpia localmente los tokens y vuelve al acceso aunque el servidor no responda; la revocación remota y la desactivación de avisos se intentan antes, sin dejar al usuario atrapado dentro de la cuenta si falla la red.
- En Expo, una renovación de acceso pendiente no puede volver a guardar credenciales después de iniciar el cierre de sesión ni reemplazar una sesión iniciada posteriormente. Las escrituras de perfil conservan el token de acceso más reciente si la renovación termina mientras se guarda el perfil. Si otra operación ya borró la sesión local, el cierre considera completada la limpieza y no muestra un error falso. La limpieza tardía de una sesión dañada tampoco puede borrar un ingreso válido guardado después.
- Cada ruta protegida de la API que consulta o modifica cuentas, incidencias, catálogos, avisos o administración rechaza una solicitud sin sesión válida con HTTP 401; los endpoints exclusivos de administración rechazan con HTTP 403 a ciudadanos y técnicos. La única lectura pública de incidencias sigue siendo el mapa sintético con su lista de campos permitidos.

## Verificación

Typecheck/export de Expo confirma compilación. El recorrido de actualización y cambio de contraseña debe validarse en teléfono con una cuenta de prueba; no usar credenciales reales en evidencias.

Implementado en Expo el 13/10/2026. El usuario técnico/ciudadano puede abrir Perfil desde la navegación inferior; pruebas físicas de guardar nombre y cambio de contraseña pendientes. Ver CP-61. El 16/10 web/Expo añadieron validación de sesiones persistidas y cierre local aunque falle la API. Firefox aprobó login/registro incompletos, sesión web corrupta y logout con respuesta 503; la suite de parseo móvil, typecheck y exportación iOS/Android aprobaron. CP-80: la validación automatizada está aprobada; el comportamiento nativo de restauración/cierre aún requiere comprobarse en teléfono.

CP-114: la suite de cierre HTTP recorre 27 combinaciones de rutas protegidas/método sin token, 12 operaciones de administración como ciudadano y técnico, y la lista permitida del mapa público. La suite completa pasó **81/81** en MongoMemoryServer temporal. Esto verifica los permisos API localmente; no cierra HTTPS de piloto ni recorridos físicos.

CP-117: pruebas deterministas de Expo cubren renovación tardía tras logout o login con otra cuenta, escritura del perfil mientras rota el token, limpieza concurrente/idempotente y limpieza de sesión dañada cuando aparece un nuevo inicio de sesión. Pasaron **9/9** casos, el validador de sesión **11/11**, typecheck y exportación Android/iOS; GitHub Actions completo pasó para `3e9a073` ([run 39051400985](https://github.com/Rodri-Paredes/cochaYa/actions/runs/39051400985)). Restauración/cierre en teléfono sigue pendiente.
