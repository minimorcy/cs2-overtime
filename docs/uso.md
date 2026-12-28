# Uso

Qué enseña cada pantalla de CS2 Overtime.

## Si los datos fallan

La web saca los datos de PandaScore. Si ese servicio falla o se agota su límite de peticiones, ninguna pantalla se rompe:

- **Con datos ya cargados**: se ven los últimos, con el aviso «No se han podido actualizar los datos: se muestran los últimos guardados.» (en «En directo», «No se ha podido actualizar el directo: se muestra lo último recibido.»). Pueden estar desfasados: un marcador o un estado puede no ser el actual.
- **Sin datos todavía**: aviso «Los datos no están disponibles ahora mismo. Vuelve a intentarlo en unos minutos.» y la pantalla vacía.
- **Recuperación**: la web lo reintenta sola cada 30 s; al recargar la página (o, en el directo, en la siguiente actualización automática) el aviso desaparece.

## En todas las pantallas

- **Cabecera**: el nombre de la web (lleva a la portada) y los enlaces **Inicio** y **Calendario**.
- **Tema**: oscuro o claro según lo que tenga puesto tu sistema; no hay selector.
- **Partidos**: cada uno es una tarjeta con la hora, el formato, el estado, los equipos y los mapas ganados. En un partido terminado el ganador va en negrita y con su marcador en color; los partidos en directo llevan una insignia roja.

## Portada (`/`)

El nombre de la web, un enlace al **calendario de eventos**, la sección **«En directo»** y la lista **«Hoy»**: los partidos del día de los eventos de tier S y A.

- **«En directo»**: los partidos que se están jugando ahora en los eventos de tier S y A, sean del día que sean, con su formato y los mapas ganados por cada equipo. Si no hay ninguno, lo dice («Ahora no hay partidos en directo.»).
- **Se actualiza sola**: cada 30 s la página vuelve a pedir el directo y cambia, sin recargar, el marcador y el estado de los partidos de «En directo» y de «Hoy». Un partido que empieza pasa a «En directo»; uno que termina sale de esa sección y queda en «Hoy» como terminado con su resultado final (puede tardar hasta un minuto más en verse). Con la pestaña oculta la página no consulta nada; al volver a ella se actualiza al momento. Sin JavaScript se ve lo que había al cargar.
- **Aviso del directo**: si no se ha podido actualizar, la sección lo avisa y deja lo último recibido.

- **Por evento**: los partidos van agrupados bajo el nombre y el logo de su evento, que enlaza a su ficha, y ordenados por hora.
- **Cada partido** se ve igual que en la ficha: hora, formato (BO1, BO3, BO5), estado y los dos equipos con su logo; en directo y terminados, también los mapas ganados.
- **Qué es «hoy»**: el día se cuenta en UTC, así que un partido de madrugada puede caer en el día vecino según tu zona horaria. Las horas sí van en la zona de tu navegador (sin JavaScript, en UTC).
- **Otro día**: `/?dia=2026-12-27` muestra los partidos de ese día, con la fecha como título. Con un valor que no es una fecha se muestra hoy.
- **Día sin partidos**: la página lo dice («Hoy no hay partidos.») y enseña debajo **«Últimos resultados»**: los 10 últimos partidos terminados de los 3 eventos de tier S y A que acabaron más recientemente, agrupados por evento, con el enlace a su ficha.
- **Avisos**: si no se han podido actualizar los datos se muestran los últimos guardados con un aviso; si no hay ninguno, un aviso de que no están disponibles.
- Cabe en un móvil.

## Calendario (`/calendario`)

Vista mensual de los torneos de tier S y A en curso, próximos y terminados en los últimos 90 días. Cada evento lleva una insignia con su tier (S o A) y el día de hoy va recuadrado en la rejilla.

- **Rejilla del mes** (de lunes a domingo): los días en los que hay algún evento aparecen resaltados.
- **Lista de eventos** del mes: nombre (enlaza a la ficha del evento), fechas de inicio y fin, y logo de la liga. Un evento que cruza de mes aparece en los dos. Uno sin fecha de fin muestra solo su día de inicio.
- **Cambiar de mes**: enlaces «Mes anterior» y «Mes siguiente». El mes va en la dirección (`/calendario?mes=2027-01`), así que se puede guardar o compartir. Sin `mes`, o con un valor que no es un mes, se muestra el mes actual.
- **Mes sin eventos**: la página lo dice («No hay eventos este mes.»).
- **Avisos**: si no se han podido actualizar los datos se muestran los últimos guardados con un aviso; si no hay ninguno, un aviso de que no están disponibles y el calendario vacío.
- Funciona sin JavaScript y cabe en un móvil sin desplazamiento horizontal.

Las fechas van en UTC: un evento que empieza cerca de medianoche puede caer en el día vecino según tu zona horaria. Los torneos terminados salen solo si acabaron en los últimos 90 días: los meses anteriores quedan vacíos.

## Ficha de evento (`/eventos/<id>`)

Se abre pulsando un evento en el calendario. Enseña el nombre y el logo del evento y sus partidos agrupados por día.

- **Cada partido**: hora, formato (BO1, BO3, BO5), estado y los dos equipos con su logo. Si aún no tiene equipos, se muestra el nombre del partido («Final: TBD vs TBD»).
- **Estado**: programado, en directo (resaltado en rojo), terminado, cancelado o aplazado. Los partidos en directo y terminados muestran además los mapas ganados por cada equipo.
- **Zona horaria**: los días y las horas van en la zona horaria de tu navegador, y la página lo indica al final. Un partido de madrugada puede caer en un día distinto según dónde estés. Sin JavaScript se muestran en UTC.
- **Partidos sin fecha**: van al final, en un grupo «Sin fecha».
- **«← Calendario»** vuelve al mes en el que empieza el evento.
- **Evento que no existe** (o que no es de tier S o A): página «Evento no encontrado» con enlace al calendario.
- **Avisos**: igual que en el calendario, si los datos no se han podido actualizar se muestran los últimos guardados con un aviso.
- Cabe en un móvil sin desplazamiento horizontal.

El marcador y la marca «En directo» se actualizan solos cada 30 s, igual que en la portada: sin recargar, y sin consultar nada mientras la pestaña está oculta. Los partidos nuevos del evento (que no estaban al cargar) sí necesitan recargar la página.
