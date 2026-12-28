## 1. Base

- [x] 1.1 [diseño] `src/styles/global.css`: variables de color para tema oscuro y claro, tipografía, enlaces, avisos, estados vacíos e insignias
- [x] 1.2 [diseño] `src/layouts/Base.astro`: `<head>`, cabecera con navegación y `aria-current`, pie y `<slot />`; las tres páginas lo usan y pierden su `<head>` y sus estilos duplicados

## 2. Componentes y páginas

- [x] 2.1 [diseño] Tarjeta de partido en `src/components/Partido.astro` y `crearPartido` de `src/lib/directo.ts`: mismo marcado, clase `ganador`, insignia de directo con punto que late (quieto con `prefers-reduced-motion`)
- [x] 2.2 [diseño] Portada: secciones «En directo», «Hoy» y «Últimos resultados» con grupos por evento y rejilla de tarjetas
- [x] 2.3 [diseño] Calendario: rejilla del mes con el día de hoy marcado y eventos como tarjetas con insignia de tier
- [x] 2.4 [diseño] Ficha de evento: cabecera del evento y partidos por día en rejilla
- [x] 2.5 [diseño] Repaso con la app abierta en móvil y escritorio, en oscuro y claro, con datos reales y con fixtures; contraste AA; capturas para el PR

## 3. Tests

- [x] 3.1 [mecánica] E2E «La cabecera lleva a la portada y al calendario»
- [x] 3.2 [mecánica] E2E «Tema oscuro y tema claro»
- [x] 3.3 [mecánica] E2E «El ganador de un partido terminado va destacado»
- [x] 3.4 [mecánica] E2E «El ganador se destaca al terminar el partido sin recargar»
- [x] 3.5 [mecánica] E2E «Insignia de tier en el calendario»
- [x] 3.6 [mecánica] E2E «La portada cabe en un móvil»
- [x] 3.7 [mecánica] Los e2e existentes siguen en verde (ajustar solo los que dependan del enlace al nombre de la web o del `nav` antiguo)

## 4. Documentación

- [x] 4.1 [mecánica] `docs/uso.md` y `docs/arquitectura.md` (layout, hoja global y temas)

## Incidencias

- Dos e2e de la ficha y uno del calendario buscaban el enlace «Calendario» en toda la página y chocaban con el de la cabecera nueva; ahora lo buscan dentro de `main` o por su texto completo.
- Los logos negros o muy oscuros (FURIA, THE ONE) no se veían sobre el tema oscuro: en ese tema los logos van sobre una placa clara (`--logo-fondo`).
- Los eventos sin logo dejaban un hueco vacío en el calendario: llevan el mismo círculo neutro que los equipos sin logo.
- Una captura salió en blanco porque el servidor de las capturas corría sobre `dist/` mientras los e2e lo reconstruían; se repitió con la suite ya terminada.
- Añadido un unitario de `ganador` (`tests/unit/directo.test.ts`), que no estaba en las tareas.
- La suite completa se pasó en la sesión (lint, tipos, 36 unitarios y 37 e2e) y no con test-runner; la repite el CI del PR.
- Revisión (ponytail-review) del diff: contraste AA comprobado en las dos paletas (texto, insignias, botón y días con evento); sin hallazgos que arreglar.
