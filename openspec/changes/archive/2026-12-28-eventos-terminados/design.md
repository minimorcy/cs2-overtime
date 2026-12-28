## Context

`obtenerEventos` pide `tournaments/running` y `tournaments/upcoming` con `filter[tier]=s,a` y una sola página de 100. `eventos()` lo guarda 10 min en la clave de caché `eventos`. `partidosDe` solo acepta ids que estén en `eventos()`, así que un evento terminado necesita estar en esa lista para tener ficha. PandaScore tiene 808 torneos S/A terminados: hay que acotar.

## Goals / Non-Goals

**Goals:** que la app tenga contenido en un parón: meses pasados en el calendario, ficha de los eventos terminados y últimos resultados en la portada.

**Non-Goals:** historial completo, paginación, tier B o inferior, diseño visual.

## Decisions

- **Ventana de 90 días por fecha de fin**: `tournaments/past` con `filter[tier]=s,a`, `range[end_at]=<hace 90 días>,<ahora>` y `sort=-end_at`. Con `sort=begin_at`, como las otras dos peticiones, la página de 100 traería los más antiguos. En seis semanas hubo unos 8 torneos S/A (cada fase cuenta como torneo), así que 90 días caben de sobra en una página.
- **Misma entrada de caché `eventos`**: la tercera petición va en el `Promise.all` de `obtenerEventos`. Alternativa descartada: clave y TTL propios para los terminados, para que un fallo de `past` no deje obsoletos los en curso. No compensa: si `past` falla, lo normal es que fallen las tres, y la caché ya sirve el dato anterior como obsoleto.
- **El mock no filtra por fecha**: `tournaments_past.json` contiene solo lo que debe salir (más un torneo de tier B para el filtro de tier). El rango de 90 días se comprueba con un unitario que mira la URL pedida.
- **«Últimos resultados» relativo al día de la portada** (`dia`, también con `?dia=`), no al reloj: así los e2e son deterministas. Lógica pura en `src/lib/hoy.ts`: los 3 eventos con fin anterior al día, del más reciente al más antiguo, y de sus partidos los `terminado` que empezaron antes del día, los 10 más recientes.
- **Solo cuando el día no tiene partidos**: con partidos hoy, la portada no cambia y no gasta peticiones de más.
- **Sin sondeo extra**: `directo.ts` solo pide los partidos de un evento cuando un partido pintado deja de estar en directo; los terminados no lo disparan.

## Risks / Trade-offs

- [Los partidos de eventos terminados se cachean 60 s como los demás, aunque ya no cambian] → hasta 180 peticiones/hora en días sin partidos y con tráfico constante; aceptable. Si molesta, TTL largo para eventos ya terminados.
- [Fixtures escritas a mano, no grabadas] → igual que las actuales; `verificar-pandascore` ya comprobó con la API real que los torneos y partidos terminados tienen esa forma.
- [El calendario sigue vacío más allá de 90 días atrás] → se dice en `docs/uso.md`.
