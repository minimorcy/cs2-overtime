## Why

El repo solo tiene OpenSpec y el PRD. Hace falta el proyecto en pie (Astro en modo servidor, tests y CI) para que los cambios siguientes del hito `base-y-datos` tengan dónde apoyarse y un CI que los valide.

## What Changes

- Proyecto Astro + TypeScript (estricto) en modo servidor con el adaptador `@astrojs/node` (standalone) y una portada mínima en castellano.
- Vitest para unitarios y Playwright para e2e, con `webServer` que construye y arranca la app con `PANDASCORE_MOCK=1`.
- ESLint (lint) y `astro check` (tipos).
- `.gitignore` con `.env`, `node_modules`, `dist` y los artefactos de los tests.
- Workflow de GitHub Actions en cada PR: lint, tipos, unitarios, build y e2e.
- `README.md`, `docs/uso.md` y `docs/arquitectura.md` iniciales, en castellano.

## Capabilities

Cambio sin requisitos: es andamiaje (herramientas, CI y documentación). No añade ni modifica capacidades y no lleva carpeta `specs/`.

## Impact

- Archivos nuevos: `package.json`, `astro.config.mjs`, `tsconfig.json`, `eslint.config.js`, `vitest.config.ts`, `playwright.config.ts`, `src/pages/index.astro`, `tests/`, `.github/workflows/ci.yml`, `README.md`, `docs/`.
- Dependencias nuevas: `astro`, `@astrojs/node`, `@astrojs/check`, `typescript`, `vitest`, `@playwright/test`, `eslint`, `typescript-eslint`, `eslint-plugin-astro`.
- Se comprueba con un e2e que abre la portada y con el CI en verde.
