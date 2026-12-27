# portada Specification

## Purpose
TBD - created by archiving change portada-hoy. Update Purpose after archive.
## Requirements
### Requirement: Lista «Hoy» en la portada
El sistema SHALL mostrar en la portada (`/`) los partidos del día de los eventos de tier S y A, agrupados por evento y ordenados por hora de inicio, cada uno con sus equipos y logos, su hora, su formato y su estado; los partidos en directo y terminados SHALL mostrar además los mapas ganados por cada equipo. El día SHALL ser el día UTC actual, o el indicado en el parámetro `dia` (`AAAA-MM-DD`) si es una fecha válida. Si los datos no están disponibles, la portada SHALL mostrar un aviso en lugar de fallar.

#### Scenario: La portada muestra los partidos del día grabado
- **WHEN** se abre la portada en el día 27 de diciembre de 2026
- **THEN** se ve bajo el evento grabado su partido de ese día, en directo, con sus equipos y el resultado 1-0, y no los partidos de otros días

#### Scenario: Día sin partidos
- **WHEN** se abre la portada en un día en el que ningún evento importante tiene partidos
- **THEN** la portada dice que no hay partidos ese día

#### Scenario: Partidos del día
- **WHEN** se filtran por un día partidos de varios días, uno de ellos sin fecha
- **THEN** quedan solo los que empiezan ese día en UTC

#### Scenario: Eventos que tocan el día
- **WHEN** se filtran por un día un evento en curso, uno ya terminado, uno que aún no ha empezado y uno en curso sin fecha de fin
- **THEN** quedan el evento en curso y el que no tiene fecha de fin

#### Scenario: Día en la dirección
- **WHEN** el parámetro `dia` falta o no es una fecha válida
- **THEN** se usa el día UTC actual

### Requirement: Enlaces de la portada
La portada SHALL enlazar al calendario, y cada evento de la lista «Hoy» SHALL enlazar a su ficha.

#### Scenario: La portada enlaza al calendario y al evento
- **WHEN** en la portada del día grabado se pulsa el nombre del evento
- **THEN** se abre la ficha de ese evento; y el enlace «Calendario de eventos» abre el calendario

