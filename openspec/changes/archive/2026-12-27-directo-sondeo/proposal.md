## Why

El PRD pide (función 3, «Directo») una sección «En directo» en la portada y un marcador que se actualice solo. Hoy `/api/live` existe, pero ninguna página lo consulta: hay que recargar para ver cambiar el marcador.

## What Changes

- Sección **«En directo»** en la portada con los partidos en juego de los eventos de tier S y A; se pinta en el servidor y se refresca en el navegador.
- **Sondeo** de `/api/live` cada 30 s desde la portada y la ficha de evento, pausado mientras la pestaña está oculta y con una consulta inmediata al volver a ella.
- Con cada respuesta se actualizan, sin recargar, la marca de directo y el marcador de todos los partidos pintados en la página (lista «Hoy» y ficha).
- Un partido que deja de estar en directo se repinta con los datos de `/api/events/[id]/matches` (estado y resultado finales).
- Si el sondeo falla o el dato llega obsoleto, la sección «En directo» lo avisa y conserva lo último mostrado.

Decisiones:
- Módulo de navegador `src/lib/directo.ts`, sin dependencias nuevas: un `<script>` por página, no una isla de framework (el PRD llama «isla» a la parte interactiva; añadir React o similar para una lista no compensa).
- Cada partido actualizado se sustituye por un `<li>` nuevo creado en el navegador (`crearPartido`), que replica el marcado de `Partido.astro`: un solo camino para partidos nuevos y cambios de marcador, a cambio de mantener el marcado en dos sitios.
- La primera consulta llega a los 30 s: el HTML del servidor ya trae el dato fresco.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `portada`: sección «En directo» y sondeo.
- `ficha-evento`: marca de directo y marcador actualizados por sondeo.

## Impact

- `src/lib/directo.ts` (nuevo), `src/components/Partido.astro`, `src/pages/index.astro`, `src/pages/eventos/[id].astro`.
- E2E nuevos en `tests/e2e/directo.spec.ts`; los de la portada pasan a mirar dentro de `#hoy`.
- Sin endpoints nuevos. Cada pestaña visible pide `/api/live` cada 30 s; la caché de 20 s limita las peticiones a PandaScore.
- README y `docs/`.
