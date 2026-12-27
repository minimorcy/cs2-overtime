## ADDED Requirements

### Requirement: Partidos en juego
El sistema SHALL devolver los partidos en juego convertidos al modelo propio.

#### Scenario: Partidos en juego desde fixtures
- **WHEN** `PANDASCORE_MOCK=1` y se piden los partidos en juego
- **THEN** se devuelven solo partidos con estado `en_directo`
