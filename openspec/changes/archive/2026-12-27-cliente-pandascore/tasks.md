## 1. Verificación del plan gratuito

- [ ] 1.1 [diseño] Llamada real con `PANDASCORE_TOKEN`: comprobar que el plan gratuito devuelve el estado `running` y el marcador por mapas (`results`) de los partidos en juego
- [ ] 1.2 [mecánica] Sustituir las fixtures de `tests/fixtures/` por respuestas grabadas de la API real

## 2. Cliente y conversión

- [x] 2.1 [diseño] Modelo propio (`Evento`, `Partido`) y conversión en `src/lib/pandascore.ts`
- [x] 2.2 [diseño] Cliente: torneos en curso y próximos de tier S y A y partidos de un torneo, con error claro si falta la clave o la API falla
- [x] 2.3 [mecánica] Modo `PANDASCORE_MOCK=1` que lee `tests/fixtures/`

## 3. Tests

- [x] 3.1 [mecánica] Test «Torneo convertido a evento»
- [x] 3.2 [mecánica] Test «Partido en juego convertido»
- [x] 3.3 [mecánica] Test «Partido sin rivales definidos»
- [x] 3.4 [mecánica] Test «Torneos de tier inferior descartados»
- [x] 3.5 [mecánica] Test «Torneos y partidos desde fixtures»
- [x] 3.6 [mecánica] Test «Falta la clave»

## 4. Documentación

- [x] 4.1 [mecánica] README y `docs/arquitectura.md`: cliente, modelo, variables de entorno y modo mock

## Incidencias

- **1.1 sin hacer: no hay `PANDASCORE_TOKEN` en el entorno** (ni en el proceso, ni en `.env`, ni en las variables de usuario o de máquina de Windows). La API responde `401 Invalid credentials` sin clave, así que **no está verificado** que el plan gratuito devuelva el estado `running` ni el marcador por mapas. Por instrucción de la fábrica (segundo intento, la clave sigue sin estar), el cambio se cierra con fixtures sintéticas y la verificación queda **pendiente del usuario**, anotada en el PR: con la clave, pedir `GET /csgo/matches/running` y comprobar `status: "running"` y `results[].score`; si el plan gratuito no los da, el directo del PRD no es viable tal cual.
- sin delegar: tareas mecánicas pequeñas y dependientes del mismo archivo de diseño (2.1), hechas por la sesión para no gastar presupuesto.
- **1.2 sin hacer**: por lo mismo, las fixtures de `tests/fixtures/` no son respuestas grabadas: están escritas a mano según la documentación pública de PandaScore. La conversión puede necesitar ajustes cuando se contraste con respuestas reales.
