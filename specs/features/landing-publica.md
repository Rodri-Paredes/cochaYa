# Landing pública de cochaYa! — web y Expo

## Alcance

Presentar cochaYa! como proyecto académico para reportar y consultar la atención de problemas del espacio público en Cochabamba. Web y Expo comparten el mismo mensaje, categorías, pasos, mapa público de demostración y acceso a cuenta; cada plataforma adapta su composición a sus controles. No aparentar que el servicio pertenece al municipio.

## Criterios verificables

- La marca y enlaces de acceso/registro son claros en escritorio y móvil; los enlaces de navegación llevan a secciones reales.
- La primera pantalla comunica en lenguaje directo qué puede hacer una persona y ofrece una acción primaria para iniciar un reporte y otra para explorar el mapa.
- El mapa Leaflet público sigue mostrando solo los datos sintéticos permitidos y respetando la cobertura urbana/zoom existentes. Un fallo del mapa conserva una indicación legible.
- La página no muestra métricas, conteos por categoría, integración municipal ni promesas temporales que no provengan de datos verificados.
- Secciones breves explican categorías actuales y el flujo real de reportar, consultar el avance y ver su cierre. Evitar repetición de tarjetas uniformes y decoración ajena al producto.
- La portada de Expo usa el mismo titular y explicación principal que la web, presenta las seis categorías y los tres pasos reales, y ofrece entrar, crear cuenta y empezar un reporte.
- Las funciones privadas (lista, creación y seguimiento personal) aparecen después de autenticarse; la portada pública solo consulta los datos sintéticos permitidos.
- Mantener el aviso de proyecto académico/no oficial y la terminología acordada; sin emojis.
- Revisar en Firefox a 1366 y 390 px: navegación, CTA, mapa, secciones, teclado/foco y ausencia de desbordamiento horizontal o errores JavaScript.
- Compilar la web y registrar capturas/resultados. Esto no sustituye una valoración de usuarios ni revisión móvil física.

## Dirección visual

Atlas cívico de Cochabamba: Fira Sans local con fallback de sistema; azul profundo `#14213d`, azul cochaYa! `#2463eb`, superficie blanca, fondo frío `#f3f6fa` y ámbar solo para estados. La composición prioriza título y acciones a la izquierda y mapa real a la derecha; usa divisiones, ritmo tipográfico y una secuencia explicativa sencilla en vez de métricas inventadas, degradados o una cuadrícula genérica de tarjetas.

## Verificación — 13/10/2026

CP-54: ocho comprobaciones aprobadas con Firefox 149, cuatro marcadores sintéticos y vistas de 1366/390 px; enlaces, contenido, categorías, pasos, foco, error recuperable, overflow y consola verificados. `npm run build --prefix project` y ESLint dirigido a `LandingPage.tsx`/`PublicDemoMap.tsx` aprobados. Capturas en `docs/evidencias/2026-10-13/CP-54-landing-escritorio.png` y `CP-54-landing-movil.png`. Las teselas dependen de OSM/conectividad; no reemplaza revisión de usabilidad ni prueba física.

## Extensión de contenido móvil — 13/10/2026

Expo adopta el titular y explicación de la web, seis categorías, los tres pasos y la declaración de proyecto académico. Mantiene el mapa Leaflet nativo y sus acciones adaptadas a móvil. Las listas y acciones privadas de reportes siguen detrás del acceso autenticado.

CP-58: typecheck y exportación de Android/iOS aprobados; el bundle servido por Metro se inspeccionó y contiene el nuevo titular, categorías y pasos, sin la frase anterior. El endpoint de Metro y la API responden por LAN. La inspección visual y el flujo tras iniciar sesión aún requieren confirmación en el iPhone.

## Comprobación del entorno activo — 16/10/2026 (CP-109)

La portada web respondió HTTP 200 tanto por loopback como por la IP LAN actual `192.168.0.38`; Firefox integrado mostró cuatro marcadores sintéticos y cero errores JavaScript. La API pública devolvió HTTP 200 y exactamente cuatro elementos con los siete campos permitidos, sin datos inesperados y dentro de la cobertura configurada. Metro respondió HTTP 200, ejecuta SDK 57 y su proceso apunta a la API LAN actual. [Resultado](../../docs/evidencias/2026-10-16/runtime/landing-lan.json). Esto confirma que la demo está disponible desde el equipo y lista para conectar; no confirma una conexión desde un teléfono ni la finalización de flujos físicos.
