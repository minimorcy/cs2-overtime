## Why

El calendario ya lista los eventos, pero no se puede abrir ninguno: falta la ficha de evento del PRD, con los partidos de cada torneo.

## What Changes

- Página nueva `/eventos/[id]` con los partidos del evento agrupados por día: equipos, logos, hora, formato (BO1/BO3/BO5) y estado (programado, en directo, terminado, cancelado, aplazado) con el resultado en mapas.
- Día y hora en la zona horaria del navegador: el servidor pinta en UTC y un script pequeño reagrupa y reformatea en el navegador.
- Cada evento del calendario enlaza a su ficha.
- Evento desconocido: página 404 con enlace al calendario. Datos obsoletos o no disponibles: aviso, nunca una página rota.

## Capabilities

### New Capabilities
- `ficha-evento`: página de un evento con sus partidos agrupados por día.

### Modified Capabilities

Ninguna: el enlace desde el calendario se especifica en `ficha-evento`.

## Impact

- Nuevos: `src/lib/ficha.ts`, `src/pages/eventos/[id].astro`, `tests/unit/ficha.test.ts`, `tests/e2e/ficha.spec.ts`.
- Modificados: `src/pages/calendario.astro` (enlace), `README.md`, `docs/uso.md`, `docs/arquitectura.md`.
- Sin dependencias nuevas ni peticiones nuevas a PandaScore: usa `partidosDe` y su caché.
