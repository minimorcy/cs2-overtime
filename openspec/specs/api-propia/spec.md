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

