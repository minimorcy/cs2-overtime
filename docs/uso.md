# Uso

Qué enseña cada pantalla de CS2 Overtime.

## Portada (`/`)

El nombre de la web, un enlace al **calendario de eventos** y la lista **«Hoy»**: los partidos del día de los eventos de tier S y A.

- **Por evento**: los partidos van agrupados bajo el nombre y el logo de su evento, que enlaza a su ficha, y ordenados por hora.
- **Cada partido** se ve igual que en la ficha: hora, formato (BO1, BO3, BO5), estado y los dos equipos con su logo; en directo y terminados, también los mapas ganados.
- **Qué es «hoy»**: el día se cuenta en UTC, así que un partido de madrugada puede caer en el día vecino según tu zona horaria. Las horas sí van en la zona de tu navegador (sin JavaScript, en UTC).
- **Otro día**: `/?dia=2026-12-27` muestra los partidos de ese día, con la fecha como título. Con un valor que no es una fecha se muestra hoy.
- **Día sin partidos**: la página lo dice («Hoy no hay partidos.»).
- **Avisos**: si no se han podido actualizar los datos se muestran los últimos guardados con un aviso; si no hay ninguno, un aviso de que no están disponibles.
- Cabe en un móvil. El marcador no se actualiza solo todavía: hay que recargar la página. Aquí irá también la sección «En directo».

## Calendario (`/calendario`)

Vista mensual de los torneos de tier S y A en curso y próximos.

- **Rejilla del mes** (de lunes a domingo): los días en los que hay algún evento aparecen resaltados.
- **Lista de eventos** del mes: nombre (enlaza a la ficha del evento), fechas de inicio y fin, y logo de la liga. Un evento que cruza de mes aparece en los dos. Uno sin fecha de fin muestra solo su día de inicio.
- **Cambiar de mes**: enlaces «Mes anterior» y «Mes siguiente». El mes va en la dirección (`/calendario?mes=2027-01`), así que se puede guardar o compartir. Sin `mes`, o con un valor que no es un mes, se muestra el mes actual.
- **Mes sin eventos**: la página lo dice («No hay eventos este mes.»).
- **Avisos**: si no se han podido actualizar los datos se muestran los últimos guardados con un aviso; si no hay ninguno, un aviso de que no están disponibles y el calendario vacío.
- Funciona sin JavaScript y cabe en un móvil sin desplazamiento horizontal.

Las fechas van en UTC: un evento que empieza cerca de medianoche puede caer en el día vecino según tu zona horaria. Solo salen torneos en curso y próximos, así que los meses pasados quedan vacíos.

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

El marcador no se actualiza solo todavía: hay que recargar la página.
