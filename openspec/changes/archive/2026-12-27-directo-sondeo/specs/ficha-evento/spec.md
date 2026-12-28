## ADDED Requirements

### Requirement: Directo en la ficha de evento
La ficha SHALL consultar `/api/live` cada 30 s mientras la pestaña esté visible y SHALL actualizar sin recargar la marca de directo y los mapas ganados de sus partidos, que SHALL seguir en el grupo de su día.

#### Scenario: La ficha actualiza el marcador del partido en directo
- **WHEN** con la ficha del evento grabado abierta el marcador del partido en directo pasa de 1-0 a 1-1 y transcurren 30 s
- **THEN** ese partido muestra 1-1 con la marca «En directo», en su mismo día, sin que la página se haya recargado

#### Scenario: Un partido programado empieza
- **WHEN** un partido programado de la ficha empieza a venir en `/api/live`
- **THEN** pasa a mostrar la marca «En directo» y su marcador
