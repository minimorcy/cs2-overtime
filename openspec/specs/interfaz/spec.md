# interfaz Specification

## Purpose
TBD - created by archiving change diseno-visual. Update Purpose after archive.
## Requirements
### Requirement: Cabecera y navegación comunes
Todas las páginas SHALL mostrar una cabecera con el nombre de la web, que enlaza a la portada, y una navegación con los enlaces «Inicio» y «Calendario», con la página actual marcada con `aria-current`.

#### Scenario: La cabecera lleva a la portada y al calendario
- **WHEN** en la ficha de un evento se pulsa «Calendario» en la cabecera y después «Inicio»
- **THEN** se abre el calendario, con «Calendario» marcado como página actual, y después la portada

### Requirement: Tema según la preferencia del sistema
La interfaz SHALL usar un tema oscuro cuando el sistema prefiere el esquema oscuro y uno claro cuando prefiere el claro.

#### Scenario: Tema oscuro y tema claro
- **WHEN** se abre la portada con el esquema de color oscuro y después con el claro
- **THEN** el fondo de la página es oscuro con texto claro en el primer caso y claro con texto oscuro en el segundo

### Requirement: Ganador destacado
En un partido terminado, el equipo con más mapas ganados SHALL mostrarse destacado; en un partido en directo, programado o empatado, ninguno.

#### Scenario: El ganador de un partido terminado va destacado
- **WHEN** se abre la ficha del evento grabado con un partido terminado 2-1 y otro en directo 1-0
- **THEN** en el terminado solo el equipo con 2 mapas va destacado, y en el que está en directo ninguno

#### Scenario: El ganador se destaca al terminar el partido sin recargar
- **WHEN** el partido en directo de la portada deja de venir en `/api/live` y su evento lo da por terminado 2-0
- **THEN** el equipo con 2 mapas pasa a ir destacado sin recargar la página

### Requirement: Tier del evento visible
El calendario SHALL mostrar en cada evento una insignia con su tier (S o A).

#### Scenario: Insignia de tier en el calendario
- **WHEN** se abren los meses de diciembre de 2026 y enero de 2027 con los datos grabados
- **THEN** el evento de diciembre lleva la insignia «S» y el de enero la insignia «A»

### Requirement: Portada adaptada a móvil
La portada SHALL presentarse sin desplazamiento horizontal en pantallas de 375 px de ancho.

#### Scenario: La portada cabe en un móvil
- **WHEN** se abre la portada del día grabado con una pantalla de 375 px de ancho
- **THEN** la página no tiene desplazamiento horizontal

