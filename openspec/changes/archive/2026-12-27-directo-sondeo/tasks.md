## 1. Sondeo y pintado

- [x] 1.1 [diseño] `src/lib/directo.ts`: `ESTADOS`, `crearPartido`, sondeo de `/api/live` cada 30 s con pausa por pestaña oculta y actualización de los partidos de la página
- [x] 1.2 [diseño] `src/components/Partido.astro`: `data-id` y `data-evento` en cada partido y etiquetas de estado compartidas con `directo.ts`
- [x] 1.3 [diseño] `src/pages/index.astro`: sección «En directo» pintada en el servidor, aviso y arranque del sondeo
- [x] 1.4 [diseño] `src/pages/eventos/[id].astro`: arranque del sondeo

## 2. E2E

- [x] 2.1 [diseño] E2E «La portada muestra los partidos en directo»
- [x] 2.2 [diseño] E2E «Un partido en directo cambia de marcador sin recargar»
- [x] 2.3 [diseño] E2E «El sondeo se pausa con la pestaña oculta»
- [x] 2.4 [diseño] E2E «Un partido termina»
- [x] 2.5 [diseño] E2E «Fallo del sondeo»
- [x] 2.6 [diseño] E2E «La ficha actualiza el marcador del partido en directo»
- [x] 2.7 [diseño] E2E «Un partido programado empieza»
- [x] 2.8 [mecánica] Los e2e de la portada miran dentro de `#hoy`

## 3. Documentación

- [x] 3.1 [mecánica] `README.md`, `docs/uso.md` y `docs/arquitectura.md`

## Incidencias

- La propuesta se escribió a mano con el formato de OpenSpec en lugar de con `/opsx:propose`, por coste; `openspec validate` la da por válida.
- Un e2e de la portada falló al añadir la sección: buscaba el único `h2` de la página y ahora hay dos. Los e2e de la portada miran dentro de `#hoy`.
- Las fixtures son fijas, así que el cambio de marcador se simula en el e2e retocando con `page.route` la respuesta real de `/api/live`, y los 30 s se adelantan con el reloj de Playwright (`page.clock`). No se añadió ningún modo de prueba al servidor.
- Sigue sin comprobarse con la API real un partido en juego (pendiente heredado de `verificar-pandascore`): el sondeo se ha probado solo con fixtures.
- La suite completa no se pasó con test-runner: en modo fábrica la pasa el CI. Sí lint, tipos, unitarios (28) y los e2e (26) en local.
