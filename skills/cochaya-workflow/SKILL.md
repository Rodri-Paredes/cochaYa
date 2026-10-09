---
name: cochaya-workflow
description: Desarrollar o corregir cochaYa! guiándose por especificaciones, pruebas y un contexto portable para continuar el proyecto en otra IA.
---

# Flujo de cochaYa!

Lee `AGENTS.md` y `docs/CONTEXTO-PARA-IA.md` antes de continuar trabajo existente. Consulta en `specs/` la función afectada; si no hay una especificación, crea una breve con comportamiento esperado y criterios de aceptación observables antes de implementar. Registra decisiones que cambien alcance, datos o seguridad en `specs/decisions/`.

Trabaja sobre el código real en `project/` (web), `backend/` (API) y `mobile/` (Expo). Mantén consistentes los contratos entre clientes y servidor, y protege la privacidad del mapa público. Verifica con las pruebas apropiadas; una compilación no sustituye una prueba en dispositivo.

Al cerrar un cambio, actualiza la fila correspondiente de `docs/TEST-MATRIX.md`, agrega una entrada corta a `docs/CHANGELOG.md` y deja en `docs/CONTEXTO-PARA-IA.md` lo comprobado, lo pendiente y el próximo paso. Marca claramente cualquier resultado pendiente de terceros o servicios externos. No copies secretos ni datos privados al contexto.
