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

## Endpoints propios, caché y sondeo

Aún no existen. El diseño previsto: el navegador solo llama a endpoints propios (`/api/...`); el servidor consulta PandaScore con `PANDASCORE_TOKEN`, que nunca llega al cliente, y guarda las respuestas en una caché en memoria con caducidad por tipo de dato.

## Pruebas y CI

- Playwright arranca la app con su `webServer` (`npm run build && npm run start`) en `http://127.0.0.1:4321` y con `PANDASCORE_MOCK=1`, para no depender de la API real.
- El workflow `CI` se ejecuta en cada PR: lint, tipos, unitarios, build y e2e.
