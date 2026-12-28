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

### Requirement: Sección «En directo» en la portada
La portada SHALL mostrar una sección «En directo» con los partidos en juego de los eventos de tier S y A, cada uno con sus equipos, su formato, la marca de directo y los mapas ganados por cada equipo; si no hay ninguno SHALL decirlo.

#### Scenario: La portada muestra los partidos en directo
- **WHEN** se abre la portada con las fixtures
- **THEN** la sección «En directo» muestra solo el partido en juego del evento de tier S, con el resultado 1-0

### Requirement: Sondeo del directo en la portada
La portada SHALL consultar `/api/live` cada 30 s mientras la pestaña esté visible y SHALL actualizar sin recargar la sección «En directo» y los partidos de la lista «Hoy». Con la pestaña oculta SHALL dejar de consultar, y al volver a ser visible SHALL consultar de inmediato. Un partido que deja de estar en directo SHALL salir de la sección «En directo» y mostrar en «Hoy» su estado y resultado finales. Si la consulta falla o el dato llega obsoleto, la sección SHALL avisarlo y conservar lo último mostrado.

#### Scenario: Un partido en directo cambia de marcador sin recargar
- **WHEN** con la portada abierta el marcador del partido en directo pasa de 1-0 a 1-1 y transcurren 30 s
- **THEN** la sección «En directo» y la lista «Hoy» muestran 1-1 sin que la página se haya recargado

#### Scenario: El sondeo se pausa con la pestaña oculta
- **WHEN** la pestaña pasa a estar oculta y transcurren 90 s
- **THEN** no se hace ninguna consulta a `/api/live`; al volver a ser visible se hace una de inmediato

#### Scenario: Un partido termina
- **WHEN** el partido en directo deja de venir en `/api/live` y los partidos de su evento lo dan por terminado 2-0
- **THEN** la sección «En directo» dice que no hay partidos en directo y la lista «Hoy» lo muestra terminado 2-0

#### Scenario: Fallo del sondeo
- **WHEN** la consulta a `/api/live` falla
- **THEN** la sección «En directo» muestra un aviso y conserva el partido con su último marcador

### Requirement: Últimos resultados en la portada
Cuando el día de la portada no tiene partidos, la portada SHALL mostrar una sección «Últimos resultados» con los 10 partidos terminados más recientes empezados antes de ese día, tomados de los 3 eventos de tier S y A terminados más recientemente, agrupados por evento (el más reciente primero), cada grupo con el enlace a la ficha del evento y cada partido con sus equipos y los mapas ganados. Si no hay ninguno, o el día tiene partidos, la sección SHALL NOT mostrarse.

#### Scenario: Día sin partidos con últimos resultados
- **WHEN** se abre la portada en un día sin partidos posterior al evento terminado grabado
- **THEN** la portada dice que no hay partidos ese día y la sección «Últimos resultados» muestra los partidos de ese evento con su resultado y el enlace a su ficha

#### Scenario: Día con partidos sin últimos resultados
- **WHEN** se abre la portada en el día 27 de diciembre de 2026
- **THEN** la portada no tiene sección «Últimos resultados»

#### Scenario: Eventos terminados más recientes
- **WHEN** se eligen para un día los eventos entre cuatro terminados antes de él, uno en curso y uno sin fecha de fin
- **THEN** quedan los tres terminados más recientes, del más reciente al más antiguo

#### Scenario: Últimos partidos terminados
- **WHEN** se filtran para un día doce partidos terminados anteriores, uno programado, uno terminado posterior al día y uno sin fecha
- **THEN** quedan los diez terminados anteriores más recientes, del más reciente al más antiguo

