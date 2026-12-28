## ADDED Requirements

### Requirement: Últimos resultados en la portada
Cuando el día de la portada no tiene partidos, la portada SHALL mostrar una sección «Últimos resultados» con los 10 partidos terminados más recientes empezados antes de ese día, tomados de los 3 eventos de tier S y A terminados más recientemente, agrupados por evento (el más reciente primero), cada grupo con el enlace a la ficha del evento y cada partido con sus equipos y los mapas ganados. Si no hay ninguno, o el día tiene partidos, la sección SHALL NOT mostrarse.

#### Scenario: Día sin partidos con últimos resultados
- **WHEN** se abre la portada en un día sin partidos posterior al evento terminado grabado
- **THEN** la portada dice que no hay partidos ese día y la sección «Últimos resultados» muestra los partidos de ese evento con su resultado y el enlace a su ficha

#### Scenario: Día con partidos sin últimos resultados
- **WHEN** se abre la portada en el día 27 de diciembre de 2026
- **THEN** la portada no tiene sección «Últimos resultados»

#### Scenario: Eventos terminados más recientes
- **WHEN** se eligen para un día los eventos entre cuatro terminados antes de él, uno en curso y uno sin fecha de fin
- **THEN** quedan los tres terminados más recientes, del más reciente al más antiguo

#### Scenario: Últimos partidos terminados
- **WHEN** se filtran para un día doce partidos terminados anteriores, uno programado, uno terminado posterior al día y uno sin fecha
- **THEN** quedan los diez terminados anteriores más recientes, del más reciente al más antiguo
