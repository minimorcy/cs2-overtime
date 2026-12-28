## 1. Lógica

- [x] 1.1 [diseño] `src/lib/ficha.ts`: `agruparPorDia(items, zona?)` y título del día
- [x] 1.2 [mecánica] Unitarios: «Agrupación por día», «Partido sin fecha» y «El día depende de la zona horaria»

## 2. Página

- [x] 2.1 [diseño] `src/pages/eventos/[id].astro`: partidos por día, estado y resultado, 404, avisos, script de zona horaria y estilos adaptados a móvil
- [x] 2.2 [mecánica] Enlace de cada evento del calendario a su ficha

## 3. E2E

- [x] 3.1 [mecánica] E2E «La ficha de un evento muestra sus partidos» (abriéndola desde el calendario; incluye «Partido sin equipos definidos»)
- [x] 3.2 [mecánica] E2E «La ficha usa la zona horaria del navegador»
- [x] 3.3 [mecánica] E2E «Volver al calendario»
- [x] 3.4 [mecánica] E2E «Evento desconocido»
- [x] 3.5 [mecánica] E2E «La ficha cabe en un móvil»

## 4. Documentación

- [x] 4.1 [mecánica] `README.md`, `docs/uso.md` y `docs/arquitectura.md`

## Incidencias

- sin delegar: las siete tareas [mecánica] eran pequeñas (tres unitarios y cinco e2e en dos archivos, un enlace y tres retoques de documentación) y dependían del marcado recién escrito; lanzar agentes costaba más que hacerlas.
- Revisión del diff (ponytail-review): un `inicio` que no fuera una fecha hacía lanzar un `RangeError` a `agruparPorDia` y la ficha respondía 500. Arreglado: la fecha ilegible cuenta como «sin fecha», con su caso en el unitario.
- La suite completa no se pasó con test-runner: en modo fábrica la pasa el CI. Sí lint, tipos, unitarios y los e2e de ficha y calendario.
