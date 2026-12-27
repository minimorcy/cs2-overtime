# Uso

Qué enseña cada pantalla de CS2 Overtime.

## Portada (`/`)

De momento, una página de presentación con el nombre de la web, su descripción y un enlace al calendario. Aquí irán la sección «En directo» y la lista «Hoy» con los partidos del día.

## Calendario (`/calendario`)

Vista mensual de los torneos de tier S y A en curso y próximos.

- **Rejilla del mes** (de lunes a domingo): los días en los que hay algún evento aparecen resaltados.
- **Lista de eventos** del mes: nombre, fechas de inicio y fin, y logo de la liga. Un evento que cruza de mes aparece en los dos. Uno sin fecha de fin muestra solo su día de inicio.
- **Cambiar de mes**: enlaces «Mes anterior» y «Mes siguiente». El mes va en la dirección (`/calendario?mes=2027-01`), así que se puede guardar o compartir. Sin `mes`, o con un valor que no es un mes, se muestra el mes actual.
- **Mes sin eventos**: la página lo dice («No hay eventos este mes.»).
- **Avisos**: si no se han podido actualizar los datos se muestran los últimos guardados con un aviso; si no hay ninguno, un aviso de que no están disponibles y el calendario vacío.
- Funciona sin JavaScript y cabe en un móvil sin desplazamiento horizontal.

Las fechas van en UTC: un evento que empieza cerca de medianoche puede caer en el día vecino según tu zona horaria. Solo salen torneos en curso y próximos, así que los meses pasados quedan vacíos. Los eventos todavía no enlazan a su ficha.

## Próximamente

- **Ficha de evento**: partidos del evento agrupados por día.
