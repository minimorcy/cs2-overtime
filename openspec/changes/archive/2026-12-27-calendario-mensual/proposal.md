## Why

La app ya sirve los eventos de tier S y A por `/api/events`, pero no hay ninguna pantalla que los enseñe. El calendario mensual es la primera funcionalidad del PRD y la puerta de entrada a la ficha de cada evento.

## What Changes

- Página nueva `/calendario` renderizada en servidor: rejilla del mes con los días que tienen evento marcados y, debajo, la lista de eventos del mes con nombre, fechas y logo.
- El mes se elige con `?mes=AAAA-MM`; sin parámetro o con uno inválido se muestra el mes actual. Enlaces «mes anterior» y «mes siguiente».
- Diseño adaptado a móvil: la rejilla y la lista caben en 375 px sin desplazamiento horizontal.
- Si los datos vienen de caché obsoleta o no hay datos, la página muestra un aviso en lugar de romperse.
- La portada enlaza al calendario.
- `src/lib/calendario.ts`: lógica pura (leer el mes, eventos del mes, días de la rejilla), con unitarios.

## Capabilities

### New Capabilities
- `calendario`: vista mensual de los eventos de tier S y A y navegación entre meses.

### Modified Capabilities

Ninguna.

## Impact

- Nuevos: `src/pages/calendario.astro`, `src/lib/calendario.ts`, `tests/unit/calendario.test.ts`, `tests/e2e/calendario.spec.ts`.
- Modificados: `src/pages/index.astro` (enlace), `README.md`, `docs/uso.md`, `docs/arquitectura.md`.
- Sin dependencias nuevas ni cambios en los endpoints.

## Decisiones

- **Mes en la URL (`?mes=`) y render en servidor**, sin JavaScript en el navegador: enlazable, y el PRD reserva las islas para el directo.
- **Días en UTC**: el servidor no conoce la zona horaria del navegador. Un evento que empieza cerca de medianoche puede caer en el día vecino para algunos visitantes; aceptable para fechas de torneo de varios días.
- **Evento sin fecha de fin**: ocupa solo su día de inicio. **Sin fecha de inicio**: no aparece en el calendario.
- **La ficha de evento es otro cambio**: los eventos de la lista aún no enlazan a ninguna parte.
