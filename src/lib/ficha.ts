// Lógica pura de la ficha de evento. Se usa en el servidor (UTC) y en el navegador (su zona):
// no importes aquí código de servidor.

export interface Dia<T> {
  /** `AAAA-MM-DD` en la zona pedida; `null` agrupa lo que no tiene fecha. */
  dia: string | null;
  items: T[];
}

/**
 * Agrupa por día según la zona horaria (`undefined`: la del sistema, que en el navegador es la del usuario).
 * Los grupos van en orden cronológico y, dentro de cada uno, por hora de inicio; lo que no tiene fecha, al final.
 */
export function agruparPorDia<T extends { inicio: string | null }>(items: T[], zona?: string): Dia<T>[] {
  // en-CA formatea como AAAA-MM-DD.
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: zona,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  // Una fecha ilegible cuenta como sin fecha: formatearla lanzaría un RangeError.
  const instante = (i: T) => (i.inicio && Date.parse(i.inicio)) || Infinity;
  const grupos: Dia<T>[] = [];
  for (const item of [...items].sort((a, b) => instante(a) - instante(b) || 0)) {
    const t = instante(item);
    const dia = Number.isFinite(t) ? fmt.format(t) : null;
    const ultimo = grupos.at(-1);
    if (ultimo && ultimo.dia === dia) ultimo.items.push(item);
    else grupos.push({ dia, items: [item] });
  }
  return grupos;
}

const fmtTitulo = new Intl.DateTimeFormat('es', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

/** «sábado, 26 de diciembre» a partir de la clave `AAAA-MM-DD` de un grupo. */
export const tituloDia = (dia: string | null) =>
  dia ? fmtTitulo.format(new Date(`${dia}T00:00:00Z`)) : 'Sin fecha';
