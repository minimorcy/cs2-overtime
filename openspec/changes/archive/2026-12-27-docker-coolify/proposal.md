## Why

La app ya hace todo lo del PRD, pero no se puede desplegar: falta la imagen de Docker que Coolify construye en el VPS y la guía con los pasos.

## What Changes

- `Dockerfile` multietapa: una etapa instala y construye (`npm ci`, `npm run build`, `npm prune --omit=dev`) y la final lleva solo `dist/`, las dependencias de producción y `package.json`. Arranca `node ./dist/server/entry.mjs` con el usuario `node`, en `0.0.0.0:4321`.
- `PANDASCORE_TOKEN` se pasa al contenedor por variable de entorno en tiempo de ejecución; no es argumento de build ni queda en ninguna capa.
- `HEALTHCHECK` contra `/api/health` (ya existe; no consulta PandaScore).
- `.dockerignore` para que `.env`, `node_modules`, `dist`, tests y `.git` no entren en el contexto.
- Paso de CI que construye la imagen, la arranca y comprueba `/api/health`.
- `docs/despliegue.md` con los pasos en Coolify, y README al día.

## Capabilities

Ninguna: es un cambio de empaquetado, CI y documentación, sin requisitos nuevos ni modificados. `/api/health` ya está especificado en `api-propia`.

## Impact

- Nuevos: `Dockerfile`, `.dockerignore`, `docs/despliegue.md`.
- Modificados: `.github/workflows/ci.yml`, `README.md`.
- El código de la app no cambia.
- Queda para el usuario: crear el recurso en Coolify y poner allí `PANDASCORE_TOKEN` (fuera de alcance según el PRD).
