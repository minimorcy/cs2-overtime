## 1. Caché

- [x] 1.1 [diseño] `src/lib/cache.ts`: `conCache` (caducidad, carga compartida, dato obsoleto si falla) y `responder` (JSON o 503 genérico)
- [x] 1.2 [diseño] Tests unitarios: «Dato vigente sin nueva carga», «Dato caducado se recarga», «Peticiones simultáneas comparten la carga», «Fallo con dato guardado», «Fallo sin dato guardado»

## 2. Datos

- [x] 2.1 [diseño] `obtenerEnDirecto()` en `src/lib/pandascore.ts` y fixture `tests/fixtures/matches_running.json`
- [x] 2.2 [diseño] Test unitario «Partidos en juego desde fixtures»

## 3. Endpoints

- [x] 3.1 [diseño] `/api/events`, `/api/events/[id]/matches`, `/api/live` y `/api/health`
- [x] 3.2 [diseño] E2E: «Eventos», «Partidos de un evento», «Evento desconocido», «Directo», «Salud»

## 4. Documentación

- [x] 4.1 [diseño] README y `docs/arquitectura.md`: endpoints, caché y cómo probarlos
