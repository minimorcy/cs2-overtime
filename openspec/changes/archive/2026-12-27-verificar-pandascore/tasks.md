# Tareas

## 1. Verificación
- [x] 1.1 [diseño] Llamar a la API real (`tournaments/running`, `tournaments/upcoming`, `matches`, `matches/running`) y comprobar lo que el plan gratuito devuelve. Verificada la forma de torneos y partidos terminados; el estado `running` y el marcador en directo quedan sin verificar (ver Incidencias)

## 2. Fixtures
- [x] 2.1 [diseño] Script `scripts/grabar-fixtures.mjs` que graba las respuestas recortadas a los campos usados, sin la clave
- [x] 2.2 [diseño] Sin partido en juego no se graba: se dejan las fixtures escritas a mano y su `README.md` dice qué se verificó y cómo grabarlas

## 3. Conversión y tests
- [x] 3.1 [diseño] Corregir `src/lib/pandascore.ts` y sus unitarios si las respuestas reales no cuadran: no hizo falta, los partidos terminados cuadran con `aPartido` y los torneos con `aEvento`
- [x] 3.2 [mecánica] Las fixtures no cambian, así que unitarios y e2e tampoco; pasan lint, tipos y unitarios

## 4. Documentación
- [x] 4.1 [mecánica] README y `tests/fixtures/README.md` al día (cómo regrabar las fixtures, qué se verificó y qué queda)

## Incidencias
- **Abierta: el directo no se pudo verificar (2026-12-27, 22:30 UTC).** La clave del plan gratuito funciona (200, límite 1000/h), pero en el momento de la prueba PandaScore no tenía ningún partido en juego, ni de CS2 ni de ningún otro juego (`/matches/running` vacío; el siguiente partido empezaba a las 03:00 UTC del 28). Tampoco hay torneos de tier S o A en curso ni próximos (parón navideño: `tournaments/running` y `tournaments/upcoming` con `filter[tier]=s,a` devuelven `[]`). Sin un partido en juego no se puede comprobar el estado `running` ni el marcador durante el partido, así que en ese intento el cambio no se cerró.
- **Lo que sí se comprobó con llamadas reales**: los partidos terminados del PGL Major Singapore 2026 (tier S, torneos 22475 y 22476, 41 partidos) tienen la forma que espera `aPartido`: `status`, `number_of_games` (3 y 5, `match_type: best_of`), `opponents[].opponent.{id,name,image_url}` y `results[].{team_id,score}` con los mapas ganados (final 1-3). Los torneos traen `tier`, `league.{name,image_url}` y `serie.full_name` como espera `aEvento`. El filtro `filter[tier]=s,a` funciona. No hizo falta tocar la conversión.
- **Primer intento del script**: grabó respuestas vacías encima de las fixtures (no había nada en juego). Se restauraron con `git checkout` y ahora el script sale con código 2 sin escribir si no hay partidos en juego.
- **Para retomarlo**: ejecutar `node --env-file-if-exists=.env scripts/grabar-fixtures.mjs` con un partido de CS2 en juego. Ojo: fuera de temporada puede haber directo solo de tier C/D y ningún torneo S/A; los e2e de `tests/e2e/api.spec.ts` necesitan al menos un evento S/A con partidos y un partido en juego de otro tier, así que conviene grabar durante un torneo S/A (los primeros de 2027 aún no están en la API).
- **Segundo intento (2026-12-27, 22:48 UTC)**: `/csgo/matches/running` y `/matches/running` (todos los juegos) siguen devolviendo `[]` con 200. Por indicación del backlog, el cambio se cierra con lo verificado: fixtures escritas a mano, conversión sin tocar, y en el PR queda anotado lo pendiente (grabar con un partido en juego y confirmar `status: running` y `results` durante el partido).
