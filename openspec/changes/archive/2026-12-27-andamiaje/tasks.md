## 1. Proyecto

- [x] 1.1 [diseño] `package.json` con scripts (`dev`, `build`, `start`, `lint`, `check`, `test`, `e2e`) y dependencias; `astro.config.mjs` en modo servidor con `@astrojs/node` standalone; `tsconfig.json` estricto
- [x] 1.2 [mecánica] `.gitignore` con `.env`, `node_modules`, `dist`, `.astro` y artefactos de Playwright
- [x] 1.3 [mecánica] Portada mínima `src/pages/index.astro` en castellano

## 2. Calidad

- [x] 2.1 [mecánica] ESLint (`eslint.config.js`) para TypeScript y Astro
- [x] 2.2 [mecánica] Vitest (`vitest.config.ts`) con un unitario de humo
- [x] 2.3 [diseño] Playwright (`playwright.config.ts`) con `webServer` (build + arranque con `PANDASCORE_MOCK=1`) y e2e «la portada se abre»
- [x] 2.4 [diseño] Workflow `.github/workflows/ci.yml` en cada PR: lint, tipos, unitarios, build y e2e

## 3. Documentación

- [x] 3.1 [mecánica] `README.md`, `docs/uso.md` y `docs/arquitectura.md` iniciales

## 4. Verificación

- [x] 4.1 [mecánica] Lint, tipos, unitarios, build y e2e pasan en local

## Incidencias

- sin delegar: todas las tareas mecánicas eran archivos de configuración de pocas líneas; no compensaba el coste de un agente.
- `astro check` falló con `Cannot find name 'process'` en `playwright.config.ts`: faltaba `@types/node`. Se añadió como dependencia de desarrollo.
- `tseslint.config()` está obsoleto: se usa `defineConfig` de `eslint/config`.
- Revisión del diff (ponytail-review): sin fallos. Se ajustó `engines.node` a `>=22.23.4`, que es lo que exige Astro 7.
- `npm audit` avisa de 6 vulnerabilidades (2 altas) en `domutils` y `css-what`, transitivas de `svgo` vía `astro` (se usan en el build, no con datos de usuarios). Solo se arreglan con `npm audit fix --force`, que rompe versiones: sigue abierto hasta que Astro actualice.
