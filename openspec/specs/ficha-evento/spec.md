# ficha-evento Specification

## Purpose
TBD - created by archiving change ficha-evento. Update Purpose after archive.
## Requirements
### Requirement: Partidos del evento agrupados por día
El sistema SHALL mostrar en `/eventos/[id]` el nombre del evento y sus partidos agrupados por día y ordenados por hora de inicio, cada uno con sus equipos y logos, su hora, su formato (BO1/BO3/BO5) y su estado; los partidos en directo y terminados SHALL mostrar además los mapas ganados por cada equipo.

#### Scenario: La ficha de un evento muestra sus partidos
- **WHEN** se abre desde el calendario de diciembre de 2026 el evento grabado
- **THEN** se ve su nombre y sus tres partidos en tres días, con equipos, logos, formato y estado, y el resultado del terminado (2-1) y del que está en directo (1-0)

#### Scenario: Agrupación por día
- **WHEN** se agrupan partidos de varios días
- **THEN** cada grupo lleva los partidos de un mismo día, en orden de inicio, y los grupos van en orden cronológico

#### Scenario: Partido sin fecha
- **WHEN** un partido no tiene fecha de inicio
- **THEN** queda en un grupo «Sin fecha» al final

#### Scenario: Partido sin equipos definidos
- **WHEN** un partido aún no tiene equipos
- **THEN** se muestra el nombre del partido en su lugar

### Requirement: Día y hora en la zona horaria del navegador
El sistema SHALL mostrar la hora de cada partido y agruparlo por día según la zona horaria del navegador; sin JavaScript SHALL mostrarlos en UTC, indicándolo.

#### Scenario: El día depende de la zona horaria
- **WHEN** se agrupa un partido de las 23:00 UTC en la zona de Madrid
- **THEN** cae en el día siguiente al que le corresponde en UTC

#### Scenario: La ficha usa la zona horaria del navegador
- **WHEN** se abre la ficha con el navegador en la zona de Tokio
- **THEN** el partido de las 15:00 UTC del 26 de diciembre aparece a las 0:00 del 27 de diciembre

### Requirement: Acceso desde el calendario
El sistema SHALL enlazar cada evento del calendario a su ficha, y la ficha SHALL enlazar de vuelta al calendario.

#### Scenario: Volver al calendario
- **WHEN** en la ficha se pulsa el enlace al calendario
- **THEN** se abre el calendario

### Requirement: Estados de error de la ficha
El sistema SHALL responder 404 con un enlace al calendario si el id no es de un evento de tier S o A conocido, y SHALL mostrar un aviso, sin romper la página, si los datos están obsoletos o no disponibles.

#### Scenario: Evento desconocido
- **WHEN** se abre `/eventos/999999` o `/eventos/abc`
- **THEN** la respuesta es 404 y la página dice que el evento no existe y enlaza al calendario

### Requirement: Ficha adaptada a móvil
El sistema SHALL presentar la ficha sin desplazamiento horizontal en pantallas de 375 px de ancho.

#### Scenario: La ficha cabe en un móvil
- **WHEN** se abre la ficha con una pantalla de 375 px de ancho
- **THEN** la página no tiene desplazamiento horizontal

### Requirement: Directo en la ficha de evento
La ficha SHALL consultar `/api/live` cada 30 s mientras la pestaña esté visible y SHALL actualizar sin recargar la marca de directo y los mapas ganados de sus partidos, que SHALL seguir en el grupo de su día.

#### Scenario: La ficha actualiza el marcador del partido en directo
- **WHEN** con la ficha del evento grabado abierta el marcador del partido en directo pasa de 1-0 a 1-1 y transcurren 30 s
- **THEN** ese partido muestra 1-1 con la marca «En directo», en su mismo día, sin que la página se haya recargado

#### Scenario: Un partido programado empieza
- **WHEN** un partido programado de la ficha empieza a venir en `/api/live`
- **THEN** pasa a mostrar la marca «En directo» y su marcador

