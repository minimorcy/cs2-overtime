## Why

El cliente de PandaScore ya convierte los datos, pero nada los sirve: el navegador no puede (ni debe) llamar a PandaScore con la clave. Hacen falta endpoints propios y una caché en el servidor para que el número de visitantes no multiplique las peticiones (límite de 1000/hora).

## What Changes

- Caché en memoria (`src/lib/cache.ts`) con caducidad por tipo de dato: eventos 10 min, partidos de un evento 60 s, directo 20 s. Las peticiones simultáneas de una misma clave comparten una sola carga y, si la carga falla, se sirve el último dato guardado marcado como obsoleto.
- Endpoints propios en `src/pages/api/`: `/api/events`, `/api/events/[id]/matches`, `/api/live` y `/api/health`.
- `obtenerEnDirecto()` en el cliente de PandaScore (`matches/running`) y su fixture.
- Unitarios de la caché y de la respuesta de error, y e2e de los endpoints con las fixtures.

## Capabilities

### New Capabilities
- `api-propia`: caché en memoria y endpoints `/api/...` que sirven los datos al navegador sin exponer la clave.

### Modified Capabilities
- `datos-pandascore`: se añade la consulta de partidos en juego.

## Impact

- Nuevos: `src/lib/cache.ts`, `src/pages/api/**`, `tests/fixtures/matches_running.json`, `tests/unit/cache.test.ts`, `tests/e2e/api.spec.ts`.
- Modificados: `src/lib/pandascore.ts`, `README.md`, `docs/arquitectura.md`.
- Sin dependencias nuevas.
