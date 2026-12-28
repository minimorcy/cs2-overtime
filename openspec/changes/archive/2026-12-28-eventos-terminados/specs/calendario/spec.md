## ADDED Requirements

### Requirement: Eventos terminados en el calendario
El sistema SHALL mostrar en el calendario los eventos de tier S y A terminados en los últimos 90 días, en los meses que tocan, con enlace a su ficha.

#### Scenario: Mes pasado con un evento terminado
- **WHEN** se abre `/calendario?mes=2026-11` con los datos grabados y se pulsa el evento terminado
- **THEN** el mes muestra ese evento con su nombre, sus fechas y su logo, y su ficha muestra sus partidos terminados con el resultado
