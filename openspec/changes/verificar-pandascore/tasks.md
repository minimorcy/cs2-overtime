# Tareas

## 1. Verificación
- [ ] 1.1 [diseño] Llamar a la API real (`tournaments/running`, `tournaments/upcoming`, `matches`, `matches/running`) y comprobar que el plan gratuito devuelve `status: running` y `results` por mapas

## 2. Fixtures
- [x] 2.1 [diseño] Script `scripts/grabar-fixtures.mjs` que graba las respuestas recortadas a los campos usados, sin la clave
- [ ] 2.2 [diseño] Sustituir las fixtures de `tests/fixtures/` por las grabadas y actualizar su `README.md`

## 3. Conversión y tests
- [ ] 3.1 [diseño] Corregir `src/lib/pandascore.ts` y sus unitarios si las respuestas reales no cuadran
- [ ] 3.2 [mecánica] Ajustar unitarios y e2e a las fixtures grabadas; pasan lint, tipos y unitarios

## 4. Documentación
- [ ] 4.1 [mecánica] README y `docs/` al día (cómo regrabar las fixtures, qué se verificó)

## Incidencias
- **Abierta: el directo no se pudo verificar (2026-12-27, 22:30 UTC).** La clave del plan gratuito funciona (200, límite 1000/h), pero en el momento de la prueba PandaScore no tenía ningún partido en juego, ni de CS2 ni de ningún otro juego (`/matches/running` vacío; el siguiente partido empezaba a las 03:00 UTC del 28). Tampoco hay torneos de tier S o A en curso ni próximos (parón navideño: `tournaments/running` y `tournaments/upcoming` con `filter[tier]=s,a` devuelven `[]`). Sin un partido en juego no se puede comprobar el estado `running` ni el marcador durante el partido, así que **el cambio no se cierra** y quedan pendientes 1.1, 2.2, 3.x y 4.1.
- **Lo que sí se comprobó con llamadas reales**: los partidos terminados del PGL Major Singapore 2026 (tier S, torneos 22475 y 22476, 41 partidos) tienen la forma que espera `aPartido`: `status`, `number_of_games` (3 y 5, `match_type: best_of`), `opponents[].opponent.{id,name,image_url}` y `results[].{team_id,score}` con los mapas ganados (final 1-3). Los torneos traen `tier`, `league.{name,image_url}` y `serie.full_name` como espera `aEvento`. El filtro `filter[tier]=s,a` funciona. No hizo falta tocar la conversión.
- **Primer intento del script**: grabó respuestas vacías encima de las fixtures (no había nada en juego). Se restauraron con `git checkout` y ahora el script sale con código 2 sin escribir si no hay partidos en juego.
- **Para retomarlo**: ejecutar `node --env-file-if-exists=.env scripts/grabar-fixtures.mjs` con un partido de CS2 en juego. Ojo: fuera de temporada puede haber directo solo de tier C/D y ningún torneo S/A; los e2e de `tests/e2e/api.spec.ts` necesitan al menos un evento S/A con partidos y un partido en juego de otro tier, así que conviene grabar durante un torneo S/A (los primeros de 2027 aún no están en la API).
