# CS2 Overtime

Web sencilla para seguir la escena competitiva de Counter-Strike 2: calendario de los torneos importantes (tier S y A), partidos de cada evento y marcador de los partidos en juego, sin registrarse.

> **Estado**: en construcción. Hay la portada con la sección «En directo» y la lista «Hoy» de los partidos del día, el calendario mensual de eventos (`/calendario`), la ficha de cada evento con sus partidos (`/eventos/<id>`), el marcador en directo que se actualiza solo y los endpoints propios con caché; falta preparar el despliegue.
>
> **Pendiente de verificar** con una clave real: que el plan gratuito devuelve el estado `running` y el marcador por mapas de los partidos en juego. Hasta entonces, `tests/fixtures/` contiene datos escritos a mano, no respuestas grabadas. El 2026-12-27 se comprobó con la API real (plan gratuito) la forma de torneos y partidos terminados, incluido el marcador final por mapas, y no hizo falta tocar la conversión; pero en dos intentos no había ningún partido en juego. Para grabar las fixtures cuando lo haya: `node --env-file-if-exists=.env scripts/grabar-fixtures.mjs` (sale con código 2 sin escribir nada si no hay directo).

## Requisitos

- Node.js 22.23.4 o superior (lo exige Astro).

## Instalación

```bash
npm install
```

## Uso

```bash
npm run dev      # desarrollo, en http://localhost:4321
npm run build    # build de producción en dist/
npm run start    # arranca el build (HOST y PORT configurables por entorno)
```

### Calendario

`/calendario` enseña el mes actual: una rejilla con los días que tienen evento marcados y la lista de torneos de tier S y A del mes, con nombre, fechas y logo. El mes se cambia con los enlaces «Mes anterior» y «Mes siguiente» o en la URL (`/calendario?mes=2027-01`). Para verlo sin clave: `PANDASCORE_MOCK=1 npm run dev` y abre <http://localhost:4321/calendario?mes=2026-12>.

### Portada: «Hoy»

La portada (`/`) lista los partidos del día (UTC) de los eventos de tier S y A, agrupados por evento, con enlace a cada ficha y al calendario. Otro día: `/?dia=AAAA-MM-DD`. Para verla sin clave: `PANDASCORE_MOCK=1 npm run dev` y abre <http://localhost:4321/?dia=2026-12-27>, el día con partido de los datos de prueba.

### Ficha de evento

Cada evento del calendario enlaza a su ficha (`/eventos/<id>`): los partidos agrupados por día, con equipos, logos, hora en la zona horaria de tu navegador, formato (BO1/BO3/BO5) y estado (programado, en directo, terminado…) con el resultado en mapas. Para verla sin clave: `PANDASCORE_MOCK=1 npm run dev` y abre <http://localhost:4321/eventos/1001>.

### Directo

La portada tiene una sección «En directo» con los partidos en juego de los eventos de tier S y A, y en la ficha de evento cada partido en juego lleva la marca «En directo». El marcador (mapas ganados) se actualiza solo cada 30 s, sin recargar, y deja de consultarse mientras la pestaña está oculta. Para verlo sin clave: `PANDASCORE_MOCK=1 npm run dev` y abre <http://localhost:4321/>; con los datos de prueba hay un partido en juego (su marcador no cambia, porque los datos son fijos).

### Endpoints propios

El navegador nunca llama a PandaScore: los datos salen de estos endpoints, que el servidor rellena con su caché.

| Endpoint | Qué devuelve |
|---|---|
| `/api/events` | Torneos de tier S y A en curso y próximos |
| `/api/events/<id>/matches` | Partidos de ese evento (404 si el id no es de un evento de `/api/events`) |
| `/api/live` | Partidos en juego de esos eventos |
| `/api/health` | `{ "estado": "ok" }` si el servidor responde |

Para probarlos sin clave: `PANDASCORE_MOCK=1 npm run dev` y `curl http://localhost:4321/api/events`. El formato de la respuesta está en [docs/arquitectura.md](docs/arquitectura.md).

### Variables de entorno

Van en un archivo `.env` (ignorado por git) o en el entorno:

| Variable | Para qué |
|---|---|
| `PANDASCORE_TOKEN` | Clave de la API de PandaScore. Solo se usa en el servidor; sin ella (y sin modo mock) el cliente falla con un error que la nombra. |
| `PANDASCORE_MOCK` | Con `1`, el cliente lee las respuestas de `tests/fixtures/` en lugar de llamar a la API, y no necesita clave. |

### Clave de PandaScore

Regístrate en <https://pandascore.co>, y copia el token del panel de tu cuenta. El plan gratuito (1000 peticiones/hora) es suficiente.

## Pruebas

```bash
npm run lint     # ESLint
npm run check    # tipos (astro check)
npm test         # unitarios (Vitest), en tests/unit/
npm run e2e      # e2e (Playwright), en tests/e2e/
```

Los e2e construyen y arrancan la app solos con `PANDASCORE_MOCK=1`, así que no necesitan clave. La primera vez instala el navegador: `npx playwright install chromium`. Los del directo (`tests/e2e/directo.spec.ts`) adelantan el reloj del navegador para no esperar los 30 s del sondeo y retocan la respuesta de `/api/live` para simular el cambio de marcador.

El CI (GitHub Actions) ejecuta todo lo anterior y el build en cada PR.

## Documentación

- [docs/uso.md](docs/uso.md): qué enseña cada pantalla.
- [docs/arquitectura.md](docs/arquitectura.md): cómo está montada la app.
