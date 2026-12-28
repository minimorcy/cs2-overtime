# datos-pandascore Specification

## Purpose
TBD - created by archiving change cliente-pandascore. Update Purpose after archive.
## Requirements
### Requirement: Conversión al modelo propio
El sistema SHALL convertir los torneos y partidos de PandaScore a un modelo propio (`Evento` y `Partido`) que no exponga la forma de la API.

#### Scenario: Torneo convertido a evento
- **WHEN** se convierte un torneo de PandaScore con liga, serie, fechas y tier
- **THEN** el evento tiene id, nombre compuesto por liga, serie y torneo, tier, fechas de inicio y fin y el logo de la liga

#### Scenario: Partido en juego convertido
- **WHEN** se convierte un partido con estado `running`, `number_of_games` 3 y `results` 1-0
- **THEN** el partido tiene estado `en_directo`, formato `BO3` y cada equipo sus mapas ganados (1 y 0)

#### Scenario: Partido sin rivales definidos
- **WHEN** se convierte un partido sin `opponents` ni `results`
- **THEN** el partido se convierte sin error, con la lista de equipos vacía

### Requirement: Filtro de tier
El sistema SHALL devolver solo torneos de tier S y A.

#### Scenario: Torneos de tier inferior descartados
- **WHEN** la respuesta contiene torneos de tier `s`, `a`, `b` y sin tier
- **THEN** solo se devuelven los de tier `s` y `a`

### Requirement: Modo mock
Con `PANDASCORE_MOCK=1` el sistema SHALL leer las respuestas de `tests/fixtures/` y no llamar a la API ni necesitar clave.

#### Scenario: Torneos y partidos desde fixtures
- **WHEN** `PANDASCORE_MOCK=1` y se piden los torneos y los partidos de uno de ellos
- **THEN** se devuelven los eventos de tier S y A y los partidos de ese torneo de las fixtures, sin peticiones de red

### Requirement: Clave solo en el servidor
El sistema SHALL leer `PANDASCORE_TOKEN` solo en el servidor y fallar con un error claro si falta o la API responde con error.

#### Scenario: Falta la clave
- **WHEN** no hay `PANDASCORE_TOKEN` ni modo mock y se piden los torneos
- **THEN** se lanza un error que nombra `PANDASCORE_TOKEN`

### Requirement: Partidos en juego
El sistema SHALL devolver los partidos en juego convertidos al modelo propio.

#### Scenario: Partidos en juego desde fixtures
- **WHEN** `PANDASCORE_MOCK=1` y se piden los partidos en juego
- **THEN** se devuelven solo partidos con estado `en_directo`

### Requirement: Eventos terminados recientes
El sistema SHALL devolver, junto con los torneos de tier S y A en curso y próximos, los de tier S y A terminados en los últimos 90 días.

#### Scenario: Eventos terminados desde fixtures
- **WHEN** `PANDASCORE_MOCK=1` y se piden los torneos
- **THEN** la lista incluye el evento terminado de tier S de las fixtures y no el terminado de tier B

#### Scenario: Petición de terminados acotada a 90 días
- **WHEN** se piden los torneos a la API real
- **THEN** se pide `tournaments/past` con el filtro de tier S y A, el rango de `end_at` de los últimos 90 días y orden por fin descendente

