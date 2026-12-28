## 1. Servidor

- [x] 1.1 [diseño] `src/lib/cache.ts`: espera de 30 s tras un fallo y `CACHE_TTL_MS`
- [x] 1.2 [diseño] `src/lib/pandascore.ts`: API simulada caída con `PANDASCORE_MOCK_CAIDA`

## 2. Tests

- [x] 2.1 [diseño] Unitario «Fallo reciente no se reintenta»
- [x] 2.2 [diseño] Unitario «Pasada la espera se reintenta»
- [x] 2.3 [diseño] Unitario «Fallo reciente sin dato guardado»
- [x] 2.4 [diseño] `playwright.config.ts`: segundo servidor para la caída
- [x] 2.5 [diseño] E2E «Con la API caída se ven el aviso y los datos anteriores»
- [x] 2.6 [diseño] E2E «Endpoints con la API caída»

## 3. Documentación

- [x] 3.1 [diseño] `README.md`, `docs/arquitectura.md`, `docs/uso.md` y `tests/fixtures/README.md`

## Incidencias

- La propuesta se escribió a mano con el formato de OpenSpec en lugar de con `/opsx:propose`, por coste; `openspec validate` la da por válida.
- Los avisos de las páginas ya existían (cambios de calendario, ficha, portada y directo): este cambio no toca la interfaz; añade la espera tras un fallo, la caída simulada y los tests que lo comprueban de punta a punta.
- No hay e2e del caso «API caída sin ningún dato guardado» (aviso de datos no disponibles): tras levantar la API, la espera de 30 s retrasaría el resto del archivo. Lo cubren los unitarios de `conCache` y `responder`.
- El 429 real de PandaScore no se ha provocado: se trata como cualquier respuesta no 2xx (comprobado solo con dobles).
- La suite completa no se pasó con test-runner: en modo fábrica la pasa el CI. Sí lint, tipos, unitarios (31) y los e2e (28) en local.
