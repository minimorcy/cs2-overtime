# Changelog

Todos los cambios relevantes de CS2 Overtime. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones, [SemVer](https://semver.org/lang/es/).

## [Unreleased]

## [0.1.0] - 2026-12-28

Primera versión.

### Added

- Calendario mensual de los torneos de Counter-Strike 2 de tier S y A, con cambio de mes, el día de hoy marcado y la insignia de tier de cada evento.
- Ficha de evento con sus partidos agrupados por día, en la zona horaria del navegador.
- Portada con la sección «En directo», la lista «Hoy» y, en los días sin partidos, «Últimos resultados».
- Marcador en directo que se actualiza solo cada 30 s y se pausa con la pestaña oculta.
- Torneos terminados en los últimos 90 días, en el calendario y con su ficha.
- Avisos con los últimos datos guardados cuando PandaScore falla o se agota el límite.
- Diseño con cabecera y navegación comunes, tema oscuro y claro según el sistema y partidos como tarjetas con el ganador destacado.
- Endpoints propios con caché en memoria (`/api/events`, `/api/events/[id]/matches`, `/api/live`, `/api/health`); la clave de PandaScore no sale del servidor.
- `Dockerfile` y guía para desplegar en Coolify.

[Unreleased]: https://github.com/minimorcy/cs2-overtime/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/minimorcy/cs2-overtime/releases/tag/v0.1.0
