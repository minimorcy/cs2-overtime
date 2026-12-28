## Why

La app solo pide a PandaScore los torneos de tier S y A en curso y próximos. En los parones (el 28-12-2026 hay 0 en curso y 0 próximos) la portada, el calendario y el directo salen vacíos y la app parece rota, aunque el último tier S (PGL Major Singapore) terminó hace dos semanas.

## What Changes

- El cliente pide además los torneos de tier S y A **terminados en los últimos 90 días** (`tournaments/past`) y los devuelve junto con los en curso y próximos.
- El calendario muestra esos eventos en sus meses, y su ficha enseña los partidos con el resultado. No cambia el código de la página ni el de la ficha: ya trabajan con la lista de eventos.
- La portada, cuando el día no tiene partidos, añade una sección **«Últimos resultados»** con los 10 últimos partidos terminados de los 3 eventos terminados más recientes, agrupados por evento y con enlace a su ficha.
- Fixture nueva `tests/fixtures/tournaments_past.json` (el modo mock falla si falta) y partidos terminados de ese torneo en `matches.json`; `scripts/grabar-fixtures.mjs` graba también `tournaments/past`.

Fuera de alcance: torneos de tier B o inferior, historial de más de 90 días, paginación y el diseño visual (va en el cambio siguiente).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `datos-pandascore`: se añade el requisito de devolver los eventos terminados recientes.
- `calendario`: se añade el requisito de mostrar los eventos terminados en sus meses, con ficha.
- `portada`: se añade el requisito de la sección «Últimos resultados».

## Impact

- Código: `src/lib/pandascore.ts` (`obtenerEventos`), `src/lib/hoy.ts` (lógica pura de los últimos resultados), `src/pages/index.astro`, `scripts/grabar-fixtures.mjs`.
- Tests: fixtures, `tests/unit/pandascore.test.ts`, `tests/unit/hoy.test.ts`, `tests/e2e/calendario.spec.ts`, `tests/e2e/portada.spec.ts`. Los tests que cuentan eventos o usan noviembre de 2026 como mes vacío hay que ajustarlos.
- PandaScore: una petición más cada 10 min (caché de eventos) y, solo en días sin partidos, hasta 3 peticiones de partidos por minuto con tráfico. Muy por debajo de las 1000 por hora.
- Documentación: `docs/uso.md`, `docs/arquitectura.md`, `tests/fixtures/README.md`.
