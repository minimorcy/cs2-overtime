## ADDED Requirements

### Requirement: Espera tras un fallo
Cuando la carga de un dato falla, el sistema SHALL NOT reintentarla hasta pasados 30 s; mientras tanto SHALL servir el último dato guardado marcado como obsoleto, o fallar si no hay ninguno, sin consultar PandaScore.

#### Scenario: Fallo reciente no se reintenta
- **WHEN** la carga de un dato caducado falla y se vuelve a pedir la misma clave antes de 30 s
- **THEN** la carga no se ejecuta otra vez y se devuelve el dato guardado marcado como obsoleto

#### Scenario: Pasada la espera se reintenta
- **WHEN** han pasado 30 s desde el fallo y se vuelve a pedir la clave
- **THEN** la carga se ejecuta de nuevo y, si va bien, se devuelve el dato nuevo, no obsoleto

#### Scenario: Fallo reciente sin dato guardado
- **WHEN** la carga falla sin dato guardado y se vuelve a pedir la clave antes de 30 s
- **THEN** la petición falla sin ejecutar la carga otra vez

### Requirement: Datos anteriores con la API caída
Si PandaScore falla o agota el límite después de haber servido datos, las páginas SHALL seguir mostrando los últimos datos guardados junto a un aviso, y los endpoints propios SHALL responder 200 con `obsoleto: true`.

#### Scenario: Con la API caída se ven el aviso y los datos anteriores
- **WHEN** con datos ya cargados la API simulada se cae y se abren la portada, el calendario y la ficha de un evento
- **THEN** cada página muestra un aviso de que no se han podido actualizar los datos y los mismos eventos y partidos que antes de la caída

#### Scenario: Endpoints con la API caída
- **WHEN** con datos ya cargados la API simulada se cae y se piden `/api/events` y `/api/live`
- **THEN** responden 200 con los datos anteriores y `obsoleto: true`
