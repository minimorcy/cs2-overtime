## Context

El servidor no conoce la zona horaria del navegador, y el día al que pertenece un partido depende de ella (un partido a las 23:00 UTC es del día siguiente en Madrid).

## Decisions

- **Agrupar en el servidor en UTC y reagrupar en el navegador.** `agruparPorDia(items, zona?)` de `src/lib/ficha.ts` es pura y genérica (cualquier cosa con `inicio`): el servidor la llama con `'UTC'` y el script de la página la vuelve a llamar sin zona (la del navegador) sobre los `<li data-inicio>` ya pintados, moviendo los nodos a sus nuevos grupos. Una sola función probada, y la página funciona sin JavaScript (en UTC, indicado).
  - Alternativa descartada: cookie con la zona horaria; la primera visita saldría igualmente en UTC y añade estado.
  - Alternativa descartada: pintar toda la lista en el cliente desde `/api/events/[id]/matches`; duplica el marcado y deja la página vacía sin JavaScript.
- **Ruta `/eventos/[id]`**, con el mismo criterio de ids que la API: solo eventos de tier S y A conocidos; el resto, 404.
- **El marcador solo se pinta en partidos en directo o terminados**; en el resto serían ceros sin significado.
- **Partidos sin equipos definidos**: se muestra el nombre del partido («Final: TBD vs TBD»).
- **Sin sondeo**: la actualización automática del marcador es del hito de directo.

## Risks / Trade-offs

- Con JavaScript, la lista se recoloca una vez al cargar si la zona del navegador no es UTC → aceptable; el script va en línea con la página y se ejecuta antes del primer pintado útil.
