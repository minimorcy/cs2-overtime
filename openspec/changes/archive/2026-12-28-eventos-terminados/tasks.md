## 1. Datos

- [x] 1.1 [diseño] `src/lib/pandascore.ts`: `obtenerEventos` pide además `tournaments/past` con tier S y A, `range[end_at]` de los últimos 90 días y `sort=-end_at`
- [x] 1.2 [mecánica] Fixtures: `tests/fixtures/tournaments_past.json` con un torneo de tier S de noviembre de 2026 y uno de tier B, y en `matches.json` tres partidos terminados del de tier S; ajustar los tests que cuenten eventos o usen noviembre de 2026 como mes vacío
- [x] 1.3 [mecánica] `scripts/grabar-fixtures.mjs`: graba también `tournaments_past` (mismo filtro y rango) y los partidos del torneo terminado más reciente
- [x] 1.4 [mecánica] Unitario «Eventos terminados desde fixtures»
- [x] 1.5 [mecánica] Unitario «Petición de terminados acotada a 90 días» (con `fetch` sustituido, mira la URL pedida)

## 2. Portada

- [x] 2.1 [diseño] `src/lib/hoy.ts`: `ultimosTerminados(eventos, dia)` (3 eventos) y `ultimosResultados(partidos, dia)` (10 partidos)
- [x] 2.2 [mecánica] Unitario «Eventos terminados más recientes»
- [x] 2.3 [mecánica] Unitario «Últimos partidos terminados»
- [x] 2.4 [diseño] `src/pages/index.astro`: sección «Últimos resultados» cuando el día no tiene partidos, agrupada por evento con enlace a la ficha

## 3. E2E

- [x] 3.1 [mecánica] E2E «Mes pasado con un evento terminado»
- [x] 3.2 [mecánica] E2E «Día sin partidos con últimos resultados»
- [x] 3.3 [mecánica] E2E «Día con partidos sin últimos resultados»

## 4. Documentación

- [x] 4.1 [mecánica] `docs/uso.md`, `docs/arquitectura.md` y `tests/fixtures/README.md`

## Incidencias

- sin delegar: las nueve tareas [mecánica] eran pequeñas (dos fixtures, cuatro unitarios en dos archivos, tres e2e y retoques de documentación) y dependían de los ids y del marcado recién escritos; lanzar agentes costaba más que hacerlas.
- El lint rechazó el parámetro sin usar del `fetch` sustituido en «Petición de terminados acotada a 90 días»; se tipa el `vi.fn` en lugar de declarar el parámetro.
- Comprobado además con la API real (servidor construido y la clave de `.env`): `/api/events` devuelve 17 eventos de tier S y A de los últimos 90 días y la portada muestra 10 últimos resultados. PandaScore acepta `range[end_at]` con fechas ISO con milisegundos.
- Revisión (ponytail-review): en «Últimos resultados» los partidos solo enseñaban la hora, sin fecha, aunque fueran de semanas atrás. Cada grupo dice ahora «Terminó el <día>» con la fecha de fin del evento. Sin más hallazgos que arreglar.
- La suite completa no se pasó con test-runner: se pasó en la sesión (lint, tipos, 35 unitarios y 31 e2e) y la repite el CI del PR.
