## Why

El PRD pide (función 5, «Estados de error») que, si PandaScore falla o se agota el límite, la web muestre los últimos datos en caché con un aviso y nunca una página rota. Las piezas ya están (la caché sirve el dato guardado marcado como obsoleto y las páginas pintan un aviso), pero faltan dos cosas: con la API caída cada petición de un visitante vuelve a llamar a PandaScore, justo lo contrario de lo que conviene con el límite agotado, y ningún e2e comprueba el camino completo porque la API simulada no se puede «caer».

## What Changes

- **Espera tras un fallo**: cuando una carga falla, la caché no la reintenta hasta pasados 30 s; mientras tanto sirve el dato guardado como obsoleto (o el error, si no hay dato) sin llamar a PandaScore. Un 429 (límite agotado) es un fallo más y sigue el mismo camino.
- **API simulada caída**: en modo mock, si la variable `PANDASCORE_MOCK_CAIDA` apunta a un archivo y ese archivo existe, toda petición simulada falla. Crear y borrar el archivo «tira» y «levanta» la API sin reiniciar el servidor.
- **`CACHE_TTL_MS`**: fuerza la caducidad de todos los datos de la caché; pensada para pruebas (con `0`, todo dato se recarga en cada petición).
- **E2E** con un segundo servidor de Playwright (puerto 4322, `CACHE_TTL_MS=0` y `PANDASCORE_MOCK_CAIDA`): con datos ya cargados se tira la API y se comprueba que portada, calendario y ficha muestran el aviso y los datos anteriores, y que los endpoints responden 200 con `obsoleto: true`.

Decisiones:
- Servidor aparte para la caída: el estado «API caída» es global al proceso y los e2e corren en paralelo; en el servidor de siempre rompería los demás tests.
- Archivo señal en lugar de un endpoint de control: no añade ninguna ruta a la app, y solo se mira en modo mock.
- Espera fija de 30 s, igual para un 429 que para cualquier otro fallo, sin leer `Retry-After` ni crecer: con el límite agotado un reintento cada 30 s por dato es inocuo (PandaScore lo rechaza sin contarlo como dato servido) y la web se recupera sola en cuanto vuelve.
- Los avisos de las páginas no cambian: ya existían desde los cambios de calendario, ficha, portada y directo.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `api-propia`: espera tras un fallo y comportamiento con la API caída.

## Impact

- `src/lib/cache.ts`, `src/lib/pandascore.ts`.
- `playwright.config.ts`, `tests/e2e/caida.spec.ts`, `tests/unit/cache.test.ts`, `.gitignore`.
- `README.md`, `docs/arquitectura.md`, `docs/uso.md`, `tests/fixtures/README.md`.
