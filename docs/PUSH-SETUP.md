# Preparar notificaciones push reales

La API y Expo ya tienen el flujo de envío/recibos y el cliente presenta avisos recibidos y abre el caso al tocar la notificación. El proyecto EAS `@rodriparedes/cochacity-demo` ya está creado y enlazado en `mobile/app.config.js`. La entrega real necesita credenciales que pertenecen a las cuentas del usuario. No guardes estas credenciales en Git ni las pegues en el chat.

## Requisitos externos

- Cuenta Expo y proyecto EAS enlazado con `mobile/app.config.js` (ya configurado).
- Para iPhone: membresía del Apple Developer Program, registrar el iPhone 17 y generar la clave APNs mediante EAS.
- Para Android: proyecto Firebase y cuenta de servicio FCM v1 cargada a EAS. El archivo JSON de servicio es secreto; no va al repositorio.
- Una compilación de desarrollo EAS instalada en cada teléfono. Expo Go SDK 57 no entrega push remoto.
- API accesible desde el teléfono y desde el worker de notificaciones. Para un piloto público, usar HTTPS.

Revisé el proyecto EAS el 16/10/2026: aún no tiene credenciales Android ni iOS.

## Enlazar y compilar

El proyecto ya está enlazado. Desde `mobile/`, confirma la sesión con la cuenta Expo propietaria:

```bash
npx eas-cli login
```

El `projectId` quedó registrado en `mobile/app.config.js`; no vuelvas a ejecutar `eas init`. Configurar credenciales push de iOS y Android en EAS con:

```bash
npx eas-cli credentials
```

Subir APNs a iOS y la clave de cuenta de servicio FCM v1 a Android cuando EAS lo solicite. Mantener el JSON de Firebase fuera de la carpeta Git. Luego crear los clientes de desarrollo:

- iOS requiere que la cuenta tenga permisos de Apple Developer para crear perfiles y claves. En `eas credentials`, usa el perfil `development` y la opción de Push Notifications para APNs. El iPhone 17 debe estar registrado para instalar una distribución interna.
- Android requiere un proyecto Firebase con una app Android cuyo ID sea `bo.cochacity.demo`. Descarga una clave JSON de cuenta de servicio para FCM v1 y cárgala directamente en la opción `Google Service Account` de EAS. No la guardes en la carpeta Git.

```bash
npx eas-cli build --platform ios --profile development
npx eas-cli build --platform android --profile development
```

Instalarlos en los teléfonos. Configurar `EXPO_PUBLIC_API_URL` con la dirección alcanzable de la API y ejecutar Expo usando el cliente de desarrollo, no Expo Go.

## Encender la cola local

El modo local queda apagado por defecto. Solo en una prueba controlada, con credenciales EAS configuradas y cuentas/dispositivos de prueba registrados, iniciar el lanzador así:

```bash
PUSH_ENABLED=true node docs/start-local.cjs
```

El botón **Activar push** de la app solicita permiso y registra el token en la cuenta autenticada. Cambios de estado/asignaciones crearán entregas en la cola. Para cerrar, usar **Desactivar push**; el cierre de sesión también intenta desactivar el dispositivo.

## Comprobación antes de declararlo completo

1. Probar el envío del proveedor a iPhone y Android con la app en primer plano, segundo plano y cerrada.
2. Tocar el aviso y confirmar que abre la incidencia correcta y actualiza el estado de lectura.
3. Verificar recibo del proveedor; un ticket aceptado no demuestra que el teléfono lo haya recibido.
4. Apagar la cola al terminar y registrar versiones, estados de permiso y evidencia sin tokens ni credenciales.

La lista detallada de criterios está en [la especificación de avisos](../specs/features/avisos.md); CP-71 en [la matriz](TEST-MATRIX.md) permanece pendiente hasta completar estas comprobaciones.
