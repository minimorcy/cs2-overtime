## 1. Lógica

- [x] 1.1 [diseño] `src/lib/hoy.ts`: `leerDia(param, hoy)`, `eventosDelDia(eventos, dia)` y `partidosDelDia(partidos, dia)`
- [x] 1.2 [mecánica] Unitarios: «Partidos del día», «Eventos que tocan el día» y «Día en la dirección»

## 2. Página

- [x] 2.1 [diseño] `src/components/Partido.astro`: marcado, estilos y hora local de un partido, sacados de la ficha; la ficha lo usa
- [x] 2.2 [diseño] `src/pages/index.astro`: lista «Hoy» por evento, enlaces, día sin partidos y avisos

## 3. E2E

- [x] 3.1 [mecánica] E2E «La portada muestra los partidos del día grabado»
- [x] 3.2 [mecánica] E2E «Día sin partidos»
- [x] 3.3 [mecánica] E2E «La portada enlaza al calendario y al evento»

## 4. Documentación

- [x] 4.1 [mecánica] `README.md`, `docs/uso.md` y `docs/arquitectura.md`

## Incidencias

- sin delegar: las cinco tareas [mecánica] eran pequeñas (tres unitarios en un archivo, tres e2e en otro y retoques de documentación) y dependían del marcado recién escrito; lanzar agentes costaba más que hacerlas.
- La propuesta se escribió a mano con el formato de OpenSpec en lugar de con `/opsx:propose`, por coste; `openspec validate` la da por válida.
- El primer e2e fallaba según el reloj: con `?dia=` igual al día actual el título era «Hoy» y no la fecha. Ahora un día pedido en la dirección se titula siempre con su fecha; «Hoy» solo sale sin parámetro (o con uno no válido).
- La suite completa no se pasó con test-runner: en modo fábrica la pasa el CI. Sí lint, tipos, unitarios (28) y los e2e (19) en local.
