# CS2 Overtime

Web sencilla para seguir la escena competitiva de Counter-Strike 2: calendario de los torneos importantes (tier S y A), partidos de cada evento y marcador de los partidos en juego, sin registrarse.

> **Estado**: andamiaje. De momento solo hay una portada de presentación; los datos de PandaScore, el calendario y el directo llegan en los cambios siguientes.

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

### Variables de entorno

Van en un archivo `.env` (ignorado por git) o en el entorno:

| Variable | Para qué |
|---|---|
| `PANDASCORE_TOKEN` | Clave de la API de PandaScore. Solo se usa en el servidor. Aún no se usa. |
| `PANDASCORE_MOCK` | Con `1`, la app servirá respuestas grabadas de `tests/fixtures/` en lugar de llamar a la API. Aún no se usa. |

### Clave de PandaScore

Regístrate en <https://pandascore.co>, y copia el token del panel de tu cuenta. El plan gratuito (1000 peticiones/hora) es suficiente.

## Pruebas

```bash
npm run lint     # ESLint
npm run check    # tipos (astro check)
npm test         # unitarios (Vitest), en tests/unit/
npm run e2e      # e2e (Playwright), en tests/e2e/
```

Los e2e construyen y arrancan la app solos con `PANDASCORE_MOCK=1`, así que no necesitan clave. La primera vez instala el navegador: `npx playwright install chromium`.

El CI (GitHub Actions) ejecuta todo lo anterior y el build en cada PR.

## Documentación

- [docs/uso.md](docs/uso.md): qué enseña cada pantalla.
- [docs/arquitectura.md](docs/arquitectura.md): cómo está montada la app.
