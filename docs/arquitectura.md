# Arquitectura

## Stack

- **Astro + TypeScript** (estricto) en modo servidor (`output: 'server'`) con el adaptador `@astrojs/node` en modo `standalone`: el build genera un servidor Node en `dist/server/entry.mjs`.
- **Vitest** para unitarios y **Playwright** para e2e.
- **ESLint** (`typescript-eslint` y `eslint-plugin-astro`) y `astro check` para los tipos.

## Estructura

```
src/pages/      páginas y endpoints propios (src/pages/api/)
src/lib/        código de servidor y utilidades
tests/unit/     unitarios (Vitest)
tests/e2e/      e2e (Playwright)
.github/workflows/ci.yml   CI en cada PR
```

## Páginas

| Ruta | Archivo | Qué hace |
|---|---|---|
| `/` | `src/pages/index.astro` | Portada: sección «En directo», lista «Hoy» con los partidos del día y enlaces al calendario y a cada evento |
| `/calendario` | `src/pages/calendario.astro` | Calendario mensual de eventos; el mes va en `?mes=AAAA-MM` |
| `/eventos/[id]` | `src/pages/eventos/[id].astro` | Ficha de evento: sus partidos agrupados por día |

Las tres páginas usan el layout `src/layouts/Base.astro` (`<head>`, cabecera con navegación y pie) y la hoja `src/styles/global.css`. Los colores son variables CSS con dos juegos, claro y oscuro, elegidos por `prefers-color-scheme`. Los estilos de la tarjeta de partido son globales, no con ámbito de Astro: la ficha y el sondeo crean y mueven tarjetas desde el navegador (`crearPartido` de `src/lib/directo.ts` repite el marcado de `src/components/Partido.astro`). `ganador` (también en `directo.ts`) decide qué equipo se destaca. Sin dependencias de CSS ni fuentes web.

El calendario se renderiza entero en el servidor, sin JavaScript en el navegador: lee los eventos de `src/lib/datos.ts` (la misma caché que `/api/events`, sin pasar por HTTP) y delega en `src/lib/calendario.ts`, que es lógica pura y en UTC: `leerMes` (parámetro inválido → mes actual), `mesVecino`, `eventosDelMes` (eventos cuyo intervalo toca el mes) y `rejillaDelMes` (días del mes, con evento o sin él, y los huecos antes del día 1). Si la caché sirve un dato obsoleto o no hay datos, la página muestra un aviso en vez de fallar.

La ficha de evento lee los partidos con `partidosDe` de `src/lib/datos.ts` (la misma caché que `/api/events/[id]/matches`) y responde 404 si el id no es de un evento de tier S o A conocido. La agrupación es `agruparPorDia(items, zona?)` de `src/lib/ficha.ts`, pura y sin dependencias de servidor, porque se ejecuta en los dos lados: el servidor no conoce la zona horaria del navegador, así que pinta la lista agrupada en UTC, y un script de la página vuelve a llamar a la misma función sin zona (la del navegador) sobre los `<li data-inicio>` ya pintados, y los mueve a sus nuevos grupos. Sin JavaScript la página se queda en UTC y lo indica. El mismo script arranca el sondeo del directo (ver más abajo).

Cada partido lo pinta el componente `src/components/Partido.astro` (marcado, estilos y un script que reescribe las horas en la zona del navegador), que comparten la ficha y la portada.

La portada calcula la lista «Hoy» en el servidor con `src/lib/hoy.ts` (puro, en UTC): `leerDia` lee el parámetro `dia` (por defecto, el día UTC actual), `eventosDelDia` se queda con los eventos en curso ese día y `partidosDelDia` con los partidos que empiezan en él. Los partidos de cada evento salen de `partidosDe`, así que la portada no añade peticiones a PandaScore más allá de esa caché (una por evento en curso cada 60 s como mucho).

Si el día no tiene partidos, la portada añade «Últimos resultados»: `ultimosTerminados` elige los 3 eventos que acabaron más recientemente antes de ese día y `ultimosResultados` los 10 últimos partidos terminados de ellos. Son como mucho 3 peticiones más por minuto, y solo en días sin partidos.

## Datos: cliente de PandaScore

`src/lib/pandascore.ts` es código de servidor (no se importa desde nada que llegue al navegador):

| Función | Qué devuelve | Peticiones a PandaScore |
|---|---|---|
| `obtenerEventos()` | `Evento[]`: torneos de tier S y A en curso, próximos y terminados en los últimos 90 días | `/csgo/tournaments/running`, `/csgo/tournaments/upcoming` y `/csgo/tournaments/past` (con `range[end_at]` y `sort=-end_at`), los tres con `filter[tier]=s,a` |
| `obtenerPartidos(eventoId)` | `Partido[]` de ese torneo, por orden de inicio | `/csgo/matches` con `filter[tournament_id]` |
| `obtenerEnDirecto()` | `Partido[]` en juego, de cualquier torneo | `/csgo/matches/running` |

- **Modelo propio**: las respuestas se convierten con `aEvento` y `aPartido`, y el resto de la app no ve la forma de la API. Un `Evento` es un torneo de PandaScore (una fase: grupos, playoffs…) con nombre `liga + serie: torneo` y el logo de la liga. Un `Partido` lleva formato (`BO1`, `BO3`…), estado (`programado`, `en_directo`, `terminado`, `cancelado`, `aplazado`) y, por equipo, los mapas ganados.
- **Filtro de tier**: además de pedirlo a la API, se descarta en local todo lo que no sea tier `s` o `a`.
- **Modo mock** (`PANDASCORE_MOCK=1`): en lugar de llamar a la API se lee `tests/fixtures/<ruta con _>.json` (ver `tests/fixtures/README.md`). Si además `PANDASCORE_MOCK_CAIDA` es la ruta de un archivo que existe, toda petición simulada falla.
- **Errores**: si falta `PANDASCORE_TOKEN` o la API no responde 2xx, se lanza un error; los endpoints sirven entonces el último dato en caché.
- **Límite conocido**: una sola página de 100 resultados por petición, sin paginar.

## Endpoints propios, caché y sondeo

El navegador solo llama a endpoints propios (`src/pages/api/`); el servidor consulta PandaScore con `PANDASCORE_TOKEN`, que nunca llega al cliente, y guarda las respuestas en una caché en memoria.

| Endpoint | Datos | Caducidad |
|---|---|---|
| `/api/events` | `Evento[]` de tier S y A | 10 min |
| `/api/events/[id]/matches` | `Partido[]` del evento | 60 s |
| `/api/live` | `Partido[]` en juego de los eventos de tier S y A | 20 s |
| `/api/health` | `{ "estado": "ok" }`, sin consultar PandaScore | sin caché |

Los tres primeros responden con la misma forma:

```json
{ "datos": [], "obsoleto": false, "actualizado": "2026-12-27T20:00:00.000Z" }
```

- `actualizado`: cuándo se cargó el dato desde PandaScore.
- `obsoleto: true`: el dato caducó, PandaScore falló al recargarlo y se sirve el último guardado. La interfaz lo usa para avisar.
- **503** `{ "error": "…" }` si PandaScore falla y no hay nada guardado. El detalle del fallo solo va al log del servidor.
- **404** en `/api/events/[id]/matches` si el id no es numérico o no es de un evento de `/api/events`: así nadie puede gastar el límite de PandaScore pidiendo ids arbitrarios.

La caché (`src/lib/cache.ts`) es un `Map` en la memoria del proceso: se vacía al reiniciar y no se comparte entre instancias. Las peticiones simultáneas del mismo dato comparten una sola llamada a PandaScore. `src/lib/datos.ts` une el cliente con la caché y es lo que usan los endpoints. `/api/live` hace una sola petición (`/csgo/matches/running`) y la filtra con la lista de eventos ya guardada.

### Cuando PandaScore falla

- **Qué cuenta como fallo**: cualquier respuesta que no sea 2xx (incluido el 429 del límite agotado), un error de red o que falte `PANDASCORE_TOKEN`.
- **Dato guardado**: si la recarga de un dato caducado falla, `conCache` devuelve el último guardado con `obsoleto: true`. Las páginas lo leen y pintan su aviso («No se han podido actualizar los datos: se muestran los últimos guardados.»); el sondeo del directo hace lo mismo en el navegador.
- **Espera tras un fallo** (`ESPERA_TRAS_FALLO`, 30 s): después de un fallo, la carga de esa clave no se reintenta hasta pasados 30 s; mientras tanto se sirve el dato guardado sin llamar a PandaScore. Así, con la API caída o el límite agotado, cada dato cuesta como mucho una petición cada 30 s, haya los visitantes que haya. La primera carga que va bien quita la espera.
- **Sin dato guardado** (servidor recién arrancado): los endpoints responden 503 y las páginas pintan el aviso «Los datos no están disponibles ahora mismo», nunca un error sin tratar. Durante la espera tampoco se reintenta.

**Límite conocido**: la espera es fija; no lee la cabecera `Retry-After` ni crece con los fallos seguidos.

`CACHE_TTL_MS` fuerza la caducidad de todos los datos (es para pruebas).

### Sondeo del directo

`src/lib/directo.ts` es el único código que sondea desde el navegador. La portada y la ficha lo arrancan con `iniciarDirecto()` en su `<script>`; no hay framework de islas.

- **Cuándo consulta**: `/api/live` cada 30 s con la pestaña visible. Al ocultarse (`visibilitychange`) se para el temporizador; al volver se consulta de inmediato y se reanuda. La primera consulta llega a los 30 s de cargar, porque el HTML del servidor ya trae el dato fresco. Como la caché del directo dura 20 s, el número de pestañas abiertas no multiplica las peticiones a PandaScore.
- **Qué repinta**: la sección `#directo` de la portada se rehace entera con la respuesta. Además, cada partido pintado en la página (`<li class="partido" data-id data-evento>`) que venga en la respuesta se sustituye por uno nuevo creado con `crearPartido`, que replica en el navegador el marcado de `Partido.astro` (hay que mantener los dos a la par).
- **Partido que termina**: si un partido marcado en directo ya no viene en `/api/live`, se pide `/api/events/[id]/matches` de su evento y se repinta con su estado y resultado finales. Esa caché dura 60 s: si aún lo da en directo, se reintenta en la siguiente consulta.
- **Fallos**: si la consulta falla o llega con `obsoleto: true`, la sección `#directo` muestra su aviso y lo pintado se conserva.

**Límite conocido**: la ficha no añade partidos que no estuvieran al cargar la página, y la lista «Hoy» tampoco.

## Pruebas y CI

- Playwright arranca la app con su `webServer` (`npm run build && npm run start`) en `http://127.0.0.1:4321` y con `PANDASCORE_MOCK=1`, para no depender de la API real.
- **API caída**: un segundo `webServer` (el mismo build, en `http://127.0.0.1:4322`) arranca con `CACHE_TTL_MS=0` y `PANDASCORE_MOCK_CAIDA=tests/fixtures/.caida`. `tests/e2e/caida.spec.ts` carga las páginas, crea ese archivo señal (desde entonces la API simulada falla) y comprueba el aviso y los datos anteriores. Va en un servidor aparte porque la caída afecta a todo el proceso y los e2e corren en paralelo.
- El workflow `CI` se ejecuta en cada PR: lint, tipos, unitarios, build y e2e.
