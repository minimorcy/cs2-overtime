## ADDED Requirements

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
