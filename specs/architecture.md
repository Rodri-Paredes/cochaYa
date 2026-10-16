# Arquitectura y contratos

| Componente | Directorio | Responsabilidad |
|---|---|---|
| Web | `project/` | Landing, formulario, paneles, mapas Leaflet, indicadores |
| API | `backend/` | Autenticación, permisos, incidencias, fotos, avisos, catálogos |
| Móvil | `mobile/` | Cliente Expo ciudadano/técnico, mapas Leaflet en WebView |
| Datos locales | `.local/` | MongoDB persistente y secreto JWT de desarrollo; excluidos de Git |

La web y el móvil consumen `/api`. `GET /incidents/public-map` no exige sesión y solo devuelve id, título, categoría, nombre de categoría, estado y coordenadas de los casos `[DEMO]` dentro de la cobertura. Los listados y detalles de casos reales requieren sesión y permisos por rol. `POST /incidents` y `GET /incidents/nearby` rechazan puntos fuera de la cobertura. La validación del servidor es la autoridad; los mapas y formularios la repiten para dar respuesta inmediata.

Los archivos `backend/lib/cochabambaBounds.js`, `project/src/lib/cochabambaBounds.ts` y `mobile/cochabambaBounds.ts` contienen la misma cobertura. Cualquier ajuste exige actualizar los tres, la especificación del mapa y las pruebas. Los nombres internos `cochacity_*` son identificadores heredados de la base y de Expo; cambiarlos requiere migración explícita.

Para levantar la demo persistente: `node docs/start-local.cjs` desde la raíz. El lanzador valida y reutiliza instancias cochaYa! reconocibles, espera readiness y no detiene procesos preexistentes; ver [especificación](features/entorno-local.md). Para Expo Go, configura `EXPO_PUBLIC_API_URL` con la IP LAN de la máquina y ejecuta `npm start --prefix mobile -- --go --lan`. Consulta [README.md](../README.md) para credenciales de demostración y comandos completos. Nunca subas `.env` ni `.local/`.
