## ADDED Requirements

### Requirement: Eventos terminados recientes
El sistema SHALL devolver, junto con los torneos de tier S y A en curso y próximos, los de tier S y A terminados en los últimos 90 días.

#### Scenario: Eventos terminados desde fixtures
- **WHEN** `PANDASCORE_MOCK=1` y se piden los torneos
- **THEN** la lista incluye el evento terminado de tier S de las fixtures y no el terminado de tier B

#### Scenario: Petición de terminados acotada a 90 días
- **WHEN** se piden los torneos a la API real
- **THEN** se pide `tournaments/past` con el filtro de tier S y A, el rango de `end_at` de los últimos 90 días y orden por fin descendente
