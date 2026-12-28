## 1. Lógica

- [x] 1.1 [diseño] `src/lib/calendario.ts`: leer el mes (`?mes=`), mes vecino, eventos del mes y días de la rejilla
- [x] 1.2 [mecánica] Unitarios: «Evento que cruza de mes», «Evento sin fecha de fin», «Parámetro de mes inválido» y «Cambio de año»

## 2. Página

- [x] 2.1 [diseño] `src/pages/calendario.astro`: rejilla, lista de eventos, enlaces de mes, aviso de datos obsoletos o no disponibles y estilos adaptados a móvil
- [x] 2.2 [mecánica] Enlace al calendario en la portada

## 3. E2E

- [x] 3.1 [mecánica] E2E «El calendario muestra los eventos del mes»
- [x] 3.2 [mecánica] E2E «Al cambiar de mes cambian los eventos»
- [x] 3.3 [mecánica] E2E «Mes sin eventos»
- [x] 3.4 [mecánica] E2E «El calendario cabe en un móvil»

## 4. Documentación

- [x] 4.1 [mecánica] `README.md`, `docs/uso.md` y `docs/arquitectura.md`

## Incidencias

- sin delegar: las ocho tareas [mecánica] eran pequeñas (cuatro unitarios y cuatro e2e en dos archivos, un enlace y tres retoques de documentación) y dependían de la lógica y el marcado recién escritos; lanzar agentes costaba más que hacerlas.
- `rtk vitest run` no supo leer la salida de Vitest 5 y dejó un informe en `.vitest/`; se borró y los unitarios se pasaron con `npx vitest run`.
- Revisión del diff (ponytail-review): `?mes=0026-12` se mostraba como 1926 porque `Date.UTC` convierte los años 0-99, y un evento de un solo día repetía la fecha («10 ene – 10 ene»). Arreglados los dos: el año debe ser de 1000 en adelante y la fecha de fin solo se pinta si es otro día.
- La suite completa no se pasó con test-runner: en modo fábrica la pasa el CI. Sí lint, tipos, unitarios y e2e del calendario.
