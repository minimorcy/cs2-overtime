# Arquitectura

## Stack

- **Astro + TypeScript** (estricto) en modo servidor (`output: 'server'`) con el adaptador `@astrojs/node` en modo `standalone`: el build genera un servidor Node en `dist/server/entry.mjs`.
- **Vitest** para unitarios y **Playwright** para e2e.
- **ESLint** (`typescript-eslint` y `eslint-plugin-astro`) y `astro check` para los tipos.

## Estructura

```
src/pages/      páginas (y, más adelante, los endpoints propios en src/pages/api/)
src/lib/        código de servidor y utilidades
tests/unit/     unitarios (Vitest)
tests/e2e/      e2e (Playwright)
.github/workflows/ci.yml   CI en cada PR
```

## Páginas

| Ruta | Archivo | Qué hace |
|---|---|---|
| `/` | `src/pages/index.astro` | Portada de presentación |

## Datos: cliente de PandaScore

`src/lib/pandascore.ts` es código de servidor (no se importa desde nada que llegue al navegador):

| Función | Qué devuelve | Peticiones a PandaScore |
|---|---|---|
| `obtenerEventos()` | `Evento[]`: torneos de tier S y A en curso y próximos | `/csgo/tournaments/running` y `/csgo/tournaments/upcoming` con `filter[tier]=s,a` |
| `obtenerPartidos(eventoId)` | `Partido[]` de ese torneo, por orden de inicio | `/csgo/matches` con `filter[tournament_id]` |

- **Modelo propio**: las respuestas se convierten con `aEvento` y `aPartido`, y el resto de la app no ve la forma de la API. Un `Evento` es un torneo de PandaScore (una fase: grupos, playoffs…) con nombre `liga + serie: torneo` y el logo de la liga. Un `Partido` lleva formato (`BO1`, `BO3`…), estado (`programado`, `en_directo`, `terminado`, `cancelado`, `aplazado`) y, por equipo, los mapas ganados.
- **Filtro de tier**: además de pedirlo a la API, se descarta en local todo lo que no sea tier `s` o `a`.
- **Modo mock** (`PANDASCORE_MOCK=1`): en lugar de llamar a la API se lee `tests/fixtures/<ruta con _>.json` (ver `tests/fixtures/README.md`).
- **Errores**: si falta `PANDASCORE_TOKEN` o la API no responde 2xx, se lanza un error; mostrar los datos en caché con un aviso será cosa de los endpoints.
- **Límite conocido**: una sola página de 100 resultados por petición, sin paginar.

## Endpoints propios, caché y sondeo

Aún no existen. El diseño previsto: el navegador solo llama a endpoints propios (`/api/...`); el servidor consulta PandaScore con `PANDASCORE_TOKEN`, que nunca llega al cliente, y guarda las respuestas en una caché en memoria con caducidad por tipo de dato.

## Pruebas y CI

- Playwright arranca la app con su `webServer` (`npm run build && npm run start`) en `http://127.0.0.1:4321` y con `PANDASCORE_MOCK=1`, para no depender de la API real.
- El workflow `CI` se ejecuta en cada PR: lint, tipos, unitarios, build y e2e.
