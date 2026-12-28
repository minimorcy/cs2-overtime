# calendario Specification

## Purpose
TBD - created by archiving change calendario-mensual. Update Purpose after archive.
## Requirements
### Requirement: Vista mensual de eventos
El sistema SHALL mostrar en `/calendario` los eventos de tier S y A cuyo intervalo de fechas (en UTC) toca el mes elegido, cada uno con su nombre, sus fechas y su logo, y una rejilla del mes con los días que tienen evento marcados.

#### Scenario: El calendario muestra los eventos del mes
- **WHEN** se abre `/calendario?mes=2026-12` con los datos grabados
- **THEN** se ve el título «diciembre de 2026» y el evento de ese mes con su nombre, sus fechas y su logo, y no el evento de enero de 2027

#### Scenario: Mes sin eventos
- **WHEN** se abre un mes en el que no hay ningún evento
- **THEN** la página dice que no hay eventos ese mes

#### Scenario: Evento que cruza de mes
- **WHEN** un evento empieza en un mes y termina en el siguiente
- **THEN** aparece en los dos meses

#### Scenario: Evento sin fecha de fin
- **WHEN** un evento no tiene fecha de fin
- **THEN** aparece solo en el mes de su fecha de inicio y marca solo ese día

### Requirement: Cambio de mes
El sistema SHALL elegir el mes con el parámetro `mes=AAAA-MM` y ofrecer enlaces al mes anterior y al siguiente; sin parámetro, o con uno inválido, SHALL mostrar el mes actual.

#### Scenario: Al cambiar de mes cambian los eventos
- **WHEN** en diciembre de 2026 se pulsa «mes siguiente»
- **THEN** se ve «enero de 2027» con el evento de enero y sin el de diciembre

#### Scenario: Parámetro de mes inválido
- **WHEN** el parámetro `mes` falta o no es un mes válido
- **THEN** se usa el mes actual

#### Scenario: Cambio de año
- **WHEN** se pide el mes siguiente a diciembre o el anterior a enero
- **THEN** se obtiene enero del año siguiente o diciembre del anterior

### Requirement: Calendario adaptado a móvil
El sistema SHALL presentar el calendario sin desplazamiento horizontal en pantallas de 375 px de ancho.

#### Scenario: El calendario cabe en un móvil
- **WHEN** se abre el calendario con una pantalla de 375 px de ancho
- **THEN** la página no tiene desplazamiento horizontal

### Requirement: Eventos terminados en el calendario
El sistema SHALL mostrar en el calendario los eventos de tier S y A terminados en los últimos 90 días, en los meses que tocan, con enlace a su ficha.

#### Scenario: Mes pasado con un evento terminado
- **WHEN** se abre `/calendario?mes=2026-11` con los datos grabados y se pulsa el evento terminado
- **THEN** el mes muestra ese evento con su nombre, sus fechas y su logo, y su ficha muestra sus partidos terminados con el resultado

