# api-propia Specification

## Purpose
TBD - created by archiving change cache-y-endpoints. Update Purpose after archive.
## Requirements
### Requirement: Caché en memoria con caducidad
El sistema SHALL guardar en memoria el resultado de cada consulta durante el tiempo de vida de su tipo de dato (eventos: 10 min; partidos de un evento: 60 s; directo: 20 s) y no repetir la consulta mientras siga vigente.

#### Scenario: Dato vigente sin nueva carga
- **WHEN** se pide dos veces la misma clave dentro de su tiempo de vida
- **THEN** la carga se ejecuta una sola vez y las dos respuestas llevan el mismo dato, no obsoleto

#### Scenario: Dato caducado se recarga
- **WHEN** se pide una clave cuyo tiempo de vida ha pasado
- **THEN** la carga se ejecuta de nuevo y se devuelve el dato nuevo

#### Scenario: Peticiones simultáneas comparten la carga
- **WHEN** llegan dos peticiones de la misma clave mientras la primera carga sigue en curso
- **THEN** la carga se ejecuta una sola vez

#### Scenario: Fallo con dato guardado
- **WHEN** el dato ha caducado y la carga falla
- **THEN** se devuelve el último dato guardado marcado como obsoleto

#### Scenario: Fallo sin dato guardado
- **WHEN** no hay dato guardado y la carga falla
- **THEN** la respuesta es 503 con un mensaje genérico que no incluye el detalle del error

### Requirement: Endpoints propios
El sistema SHALL servir los datos por `/api/events`, `/api/events/[id]/matches` y `/api/live` como JSON `{ datos, obsoleto, actualizado }` en el modelo propio, sin exponer `PANDASCORE_TOKEN`.

#### Scenario: Eventos
- **WHEN** se pide `/api/events` con las fixtures
- **THEN** responde 200 con los eventos de tier S y A

#### Scenario: Partidos de un evento
- **WHEN** se pide `/api/events/1001/matches` con las fixtures
- **THEN** responde 200 con los partidos de ese evento

#### Scenario: Evento desconocido
- **WHEN** se pide `/api/events/[id]/matches` con un id que no es numérico o no es de un evento de tier S o A
- **THEN** responde 404 sin consultar los partidos

#### Scenario: Directo
- **WHEN** se pide `/api/live` con las fixtures
- **THEN** responde 200 solo con los partidos en juego de eventos de tier S y A

### Requirement: Endpoint de salud
El sistema SHALL responder en `/api/health` con 200 y `{ "estado": "ok" }` sin consultar PandaScore.

#### Scenario: Salud
- **WHEN** se pide `/api/health`
- **THEN** responde 200 con `{ "estado": "ok" }`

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

