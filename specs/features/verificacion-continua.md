# Verificación continua de cochaYa!

## Alcance

En cada push a `main` y solicitud de integración, GitHub Actions valida las capas reproducibles del repositorio. Esto reduce el riesgo de integrar cambios que rompan la API, la web o la compilación de los clientes Expo.

## Criterios verificables

- El pipeline instala dependencias desde los archivos de bloqueo y usa la versión Node definida para el proyecto.
- Antes de compilar, ejecuta las suites unitarias, de integración, cierre, almacenamiento, restauración y persistencia aislada del backend.
- Ejecuta ESLint web, los contratos de avisos y errores de red, y completa el build de producción.
- Ejecuta las pruebas unitarias de sesión, errores de red, fotos, apertura/lectura de avisos y cambios administrativos en Expo; valida tipos y exporta los bundles para iOS y Android.
- Un fallo en cualquier comando deja el trabajo en estado fallido; no se marca el pipeline como aprobado si no se generan los dos destinos Expo.
- Las pruebas usan datos sintéticos, MongoDB temporal y configuración local; no requieren secretos del usuario ni se conectan a la base de demostración.
- El pipeline acredita contratos y compilación reproducible, no funcionamiento táctil, permisos de teléfono, entrega real APNs/FCM, firma de instaladores ni disponibilidad de infraestructura externa.

## Verificación

La matriz CP-90 registra las ejecuciones locales y la cobertura del workflow. El 16/10, GitHub Actions completó para el PR #1 la instalación limpia desde lockfiles, todas las suites backend/web/Expo, ESLint, build web, typecheck Expo y exportaciones iOS/Android; el resultado [remoto](https://github.com/Rodri-Paredes/cochaYa/actions/runs/38950963620) fue satisfactorio. Las seis advertencias Fast Refresh locales quedan visibles y no equivalen a errores de ESLint. El job no acredita ejecución táctil, instalación de un paquete firmado, entrega APNs/FCM ni disponibilidad del piloto.
