# Verificar PandaScore con llamadas reales

## Why
El cliente de PandaScore y sus fixtures se escribieron a mano según la documentación pública. El PRD deja por verificar que el plan gratuito devuelve el estado `running` y el marcador por mapas de los partidos en juego; de eso depende la funcionalidad «Directo».

## What Changes
- Comprobar con llamadas reales (con `PANDASCORE_TOKEN`) que el plan gratuito devuelve `status: running` y `results` con los mapas ganados.
- Sustituir las fixtures escritas a mano de `tests/fixtures/` por respuestas grabadas, recortadas a los campos que usa la app y sin la clave.
- Corregir la conversión (`src/lib/pandascore.ts`) y sus unitarios solo si las respuestas reales no cuadran.
- Si no hay partido en directo o el plan gratuito no lo da, el cambio se cierra con lo verificado: se dejan las fixtures escritas a mano y se anota en `## Incidencias` de `tasks.md` y en el PR lo que queda por grabar.

## Capabilities
Ninguna nueva ni modificada: no cambian los requisitos de `datos-pandascore`, solo los datos de prueba (y la conversión, si hay que arreglarla para cumplir los requisitos que ya existen).

## Impact
- `tests/fixtures/*.json` y su `README.md`.
- `scripts/grabar-fixtures.mjs` (nuevo): regraba las fixtures.
- Tests unitarios y e2e que dependan de ids o nombres de las fixtures.
- `README.md` y `docs/`.
