## Why

La portada es solo una página de presentación. El PRD pide en ella la lista «Hoy»: los partidos del día de los eventos de tier S y A, para ver de un vistazo qué se juega sin pasar por el calendario.

## What Changes

- La portada (`/`) muestra la lista «Hoy»: los partidos del día de los eventos importantes, agrupados por evento y ordenados por hora, con el mismo aspecto que en la ficha (hora, formato, estado, equipos, logos y mapas ganados).
- Cada grupo enlaza a la ficha de su evento, y la portada enlaza al calendario.
- El día es el día UTC actual; se puede fijar con `/?dia=AAAA-MM-DD` (igual que `?mes=` en el calendario), que es también lo que usa el e2e para abrir el día grabado.
- Las horas se reescriben en la zona horaria del navegador; sin JavaScript van en UTC.
- Día sin partidos y datos no disponibles: mensaje o aviso, nunca una página rota.
- El marcado de un partido sale de la ficha a un componente compartido (`src/components/Partido.astro`), sin cambiar lo que se ve en la ficha.
- `README.md`, `docs/uso.md` y `docs/arquitectura.md` al día.

## Capabilities

### New Capabilities
- `portada`: lo que enseña la portada. Empieza con la lista «Hoy» y los enlaces; la sección «En directo» se añadirá aquí.

### Modified Capabilities

Ninguna: la ficha no cambia de comportamiento.

## Impact

- `src/pages/index.astro`, `src/lib/hoy.ts` (nuevo), `src/components/Partido.astro` (nuevo), `src/pages/eventos/[id].astro` (usa el componente).
- Peticiones a PandaScore: la portada pide los partidos de cada evento que toca el día, por la caché ya existente (`partidosDe`, 60 s por evento). Sin dependencias nuevas.

## Decisiones

- **Día en UTC, no en la zona del navegador**: el servidor no conoce la zona y la lista debe verse sin JavaScript. Para una zona lejana a UTC, un partido de madrugada puede quedar en el día vecino; se documenta, como en el calendario.
- **`?dia=` en vez de un reloj falso para los tests**: no mete código solo de pruebas en la app y deja la dirección de un día compartible.
- **Sin navegación «día anterior / siguiente»**: no se pide; para otros días está la ficha del evento.
