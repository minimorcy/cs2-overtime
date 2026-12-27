# Fixtures de PandaScore

Respuestas que sirve el modo `PANDASCORE_MOCK=1`. El nombre del archivo es la ruta de la API con `/` cambiado por `_` (`tournaments/running` → `tournaments_running.json`).

> **Pendiente**: estos datos son inventados y están escritos a mano según la documentación pública de PandaScore, solo con los campos que usa la app. No son respuestas grabadas: hay que sustituirlos por respuestas reales cuando haya `PANDASCORE_TOKEN`.

`matches_running.json` lleva un partido en juego de un torneo de tier S y otro de un torneo de tier B, para comprobar que `/api/live` descarta el segundo.
