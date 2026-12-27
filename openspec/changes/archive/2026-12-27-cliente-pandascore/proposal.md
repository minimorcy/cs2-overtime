## Why

La app necesita los datos de PandaScore (torneos de CS2 de tier S y A y sus partidos) en un modelo propio, y poder funcionar sin clave en tests y CI. Es además el primer cambio de datos: debe comprobar con una llamada real que el plan gratuito da el estado `running` y el marcador por mapas.

## What Changes

- Cliente de servidor `src/lib/pandascore.ts`: torneos en curso y próximos de tier S y A, y partidos de un torneo. La clave (`PANDASCORE_TOKEN`) solo se lee en el servidor.
- Conversión de las respuestas de PandaScore al modelo propio (`Evento`, `Partido`): nombre, fechas, logo, formato BOn, estado en castellano y mapas ganados por equipo.
- Filtro de tier (solo `s` y `a`), aplicado también en local.
- Modo `PANDASCORE_MOCK=1`: lee `tests/fixtures/` en lugar de llamar a la API.
- Verificación con una llamada real del estado `running` y del marcador por mapas en el plan gratuito.

Decisiones:
- Un «evento» es un torneo de PandaScore (una fase: grupos, playoffs…), con nombre `liga + serie: torneo` y el logo de la liga. Agrupar fases por serie queda para el cambio del calendario si hace falta.
- El marcador es `results` (mapas ganados por equipo); no se modela el detalle de cada mapa (fuera de alcance del PRD).
- Sin paginación: una página de 100 por petición.

## Capabilities

### New Capabilities
- `datos-pandascore`: obtención de torneos y partidos de PandaScore, conversión al modelo propio, filtro de tier y modo mock.

### Modified Capabilities

Ninguna.

## Impact

- Nuevo: `src/lib/pandascore.ts`, `tests/unit/pandascore.test.ts`, `tests/fixtures/`.
- Documentación: `README.md`, `docs/arquitectura.md`.
- Sin dependencias nuevas (usa `fetch` y `node:fs`).
