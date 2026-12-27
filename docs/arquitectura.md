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

El calendario se renderiza entero en el servidor, sin JavaScript en el navegador: lee los eventos de `src/lib/datos.ts` (la misma caché que `/api/events`, sin pasar por HTTP) y delega en `src/lib/calendario.ts`, que es lógica pura y en UTC: `leerMes` (parámetro inválido → mes actual), `mesVecino`, `eventosDelMes` (eventos cuyo intervalo toca el mes) y `rejillaDelMes` (días del mes, con evento o sin él, y los huecos antes del día 1). Si la caché sirve un dato obsoleto o no hay datos, la página muestra un aviso en vez de fallar.

La ficha de evento lee los partidos con `partidosDe` de `src/lib/datos.ts` (la misma caché que `/api/events/[id]/matches`) y responde 404 si el id no es de un evento de tier S o A conocido. La agrupación es `agruparPorDia(items, zona?)` de `src/lib/ficha.ts`, pura y sin dependencias de servidor, porque se ejecuta en los dos lados: el servidor no conoce la zona horaria del navegador, así que pinta la lista agrupada en UTC, y un script de la página vuelve a llamar a la misma función sin zona (la del navegador) sobre los `<li data-inicio>` ya pintados, y los mueve a sus nuevos grupos. Sin JavaScript la página se queda en UTC y lo indica. El mismo script arranca el sondeo del directo (ver más abajo).

Cada partido lo pinta el componente `src/components/Partido.astro` (marcado, estilos y un script que reescribe las horas en la zona del navegador), que comparten la ficha y la portada.

La portada calcula la lista «Hoy» en el servidor con `src/lib/hoy.ts` (puro, en UTC): `leerDia` lee el parámetro `dia` (por defecto, el día UTC actual), `eventosDelDia` se queda con los eventos en curso ese día y `partidosDelDia` con los partidos que empiezan en él. Los partidos de cada evento salen de `partidosDe`, así que la portada no añade peticiones a PandaScore más allá de esa caché (una por evento en curso cada 60 s como mucho).

## Datos: cliente de PandaScore

`src/lib/pandascore.ts` es código de servidor (no se importa desde nada que llegue al navegador):

| Función | Qué devuelve | Peticiones a PandaScore |
|---|---|---|
| `obtenerEventos()` | `Evento[]`: torneos de tier S y A en curso y próximos | `/csgo/tournaments/running` y `/csgo/tournaments/upcoming` con `filter[tier]=s,a` |
| `obtenerPartidos(eventoId)` | `Partido[]` de ese torneo, por orden de inicio | `/csgo/matches` con `filter[tournament_id]` |
| `obtenerEnDirecto()` | `Partido[]` en juego, de cualquier torneo | `/csgo/matches/running` |

- **Modelo propio**: las respuestas se convierten con `aEvento` y `aPartido`, y el resto de la app no ve la forma de la API. Un `Evento` es un torneo de PandaScore (una fase: grupos, playoffs…) con nombre `liga + serie: torneo` y el logo de la liga. Un `Partido` lleva formato (`BO1`, `BO3`…), estado (`programado`, `en_directo`, `terminado`, `cancelado`, `aplazado`) y, por equipo, los mapas ganados.
- **Filtro de tier**: además de pedirlo a la API, se descarta en local todo lo que no sea tier `s` o `a`.
- **Modo mock** (`PANDASCORE_MOCK=1`): en lugar de llamar a la API se lee `tests/fixtures/<ruta con _>.json` (ver `tests/fixtures/README.md`).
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
- `obsoleto: true`: el dato caducó, PandaScore falló al recargarlo y se sirve el último guardado. La interfaz lo usará para avisar.
- **503** `{ "error": "…" }` si PandaScore falla y no hay nada guardado. El detalle del fallo solo va al log del servidor.
- **404** en `/api/events/[id]/matches` si el id no es numérico o no es de un evento de `/api/events`: así nadie puede gastar el límite de PandaScore pidiendo ids arbitrarios.

La caché (`src/lib/cache.ts`) es un `Map` en la memoria del proceso: se vacía al reiniciar y no se comparte entre instancias. Las peticiones simultáneas del mismo dato comparten una sola llamada a PandaScore. `src/lib/datos.ts` une el cliente con la caché y es lo que usan los endpoints. `/api/live` hace una sola petición (`/csgo/matches/running`) y la filtra con la lista de eventos ya guardada.

**Límite conocido**: con un dato caducado y PandaScore caído, cada petición reintenta la carga.

### Sondeo del directo

`src/lib/directo.ts` es el único código que sondea desde el navegador. La portada y la ficha lo arrancan con `iniciarDirecto()` en su `<script>`; no hay framework de islas.

- **Cuándo consulta**: `/api/live` cada 30 s con la pestaña visible. Al ocultarse (`visibilitychange`) se para el temporizador; al volver se consulta de inmediato y se reanuda. La primera consulta llega a los 30 s de cargar, porque el HTML del servidor ya trae el dato fresco. Como la caché del directo dura 20 s, el número de pestañas abiertas no multiplica las peticiones a PandaScore.
- **Qué repinta**: la sección `#directo` de la portada se rehace entera con la respuesta. Además, cada partido pintado en la página (`<li class="partido" data-id data-evento>`) que venga en la respuesta se sustituye por uno nuevo creado con `crearPartido`, que replica en el navegador el marcado de `Partido.astro` (hay que mantener los dos a la par).
- **Partido que termina**: si un partido marcado en directo ya no viene en `/api/live`, se pide `/api/events/[id]/matches` de su evento y se repinta con su estado y resultado finales. Esa caché dura 60 s: si aún lo da en directo, se reintenta en la siguiente consulta.
- **Fallos**: si la consulta falla o llega con `obsoleto: true`, la sección `#directo` muestra su aviso y lo pintado se conserva.

**Límite conocido**: la ficha no añade partidos que no estuvieran al cargar la página, y la lista «Hoy» tampoco.

## Pruebas y CI

- Playwright arranca la app con su `webServer` (`npm run build && npm run start`) en `http://127.0.0.1:4321` y con `PANDASCORE_MOCK=1`, para no depender de la API real.
- El workflow `CI` se ejecuta en cada PR: lint, tipos, unitarios, build y e2e.
