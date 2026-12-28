# Fixtures de PandaScore

Respuestas que sirve el modo `PANDASCORE_MOCK=1`. El nombre del archivo es la ruta de la API con `/` cambiado por `_` (`tournaments/running` → `tournaments_running.json`).

> **Pendiente**: estos datos son inventados y están escritos a mano según la documentación pública de PandaScore, solo con los campos que usa la app. No son respuestas grabadas. El 2026-12-27 se comprobó con la API real que torneos y partidos terminados tienen esta forma (`status`, `number_of_games`, `opponents[].opponent`, `results[].{team_id,score}` con los mapas ganados), pero no había ningún partido en juego: falta confirmar `status: running` y el marcador durante el partido. Para sustituirlos por respuestas grabadas, con un partido de CS2 en juego (mejor durante un torneo de tier S o A): `node --env-file-if-exists=.env scripts/grabar-fixtures.mjs`. Después hay que ajustar los ids y nombres que esperan los unitarios y los e2e.

`.caida` (ignorado por git) no es una fixture: es el archivo señal que crean los e2e de la API caída (`PANDASCORE_MOCK_CAIDA`); mientras existe, la API simulada falla.

`tournaments_past.json` lleva un torneo terminado de tier S (1005, noviembre de 2026, con tres partidos terminados en `matches.json`) y otro de tier B, que se descarta. El modo mock no aplica el rango de 90 días: sirve el archivo entero.

`matches_running.json` lleva un partido en juego de un torneo de tier S y otro de un torneo de tier B, para comprobar que `/api/live` descarta el segundo.
