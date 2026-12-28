// Lógica pura de la lista «Hoy» de la portada. Todo en UTC: el servidor no conoce la zona del navegador.
import type { Evento, Partido } from './pandascore';

const DIA_MS = 86_400_000;
const clave = (d: Date) => d.toISOString().slice(0, 10);

/** Lee `AAAA-MM-DD`; si falta o no es una fecha válida, el día UTC de `hoy`. */
export function leerDia(param: string | null | undefined, hoy = new Date()): string {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(param ?? '') ? Date.parse(`${param}T00:00:00Z`) : NaN;
  // La ida y vuelta descarta fechas como el 30 de febrero, que Date.parse puede aceptar.
  return !Number.isNaN(t) && clave(new Date(t)) === param ? param : clave(hoy);
}

/** Eventos ya empezados al acabar el día y no terminados antes de él; sin fecha de fin cuentan como en curso. */
export function eventosDelDia(eventos: Evento[], dia: string): Evento[] {
  const desde = Date.parse(`${dia}T00:00:00Z`);
  return eventos.filter(
    (e) => e.inicio && Date.parse(e.inicio) < desde + DIA_MS && (!e.fin || Date.parse(e.fin) >= desde),
  );
}

/** Los eventos terminados antes del día, del más reciente al más antiguo. */
export function ultimosTerminados(eventos: Evento[], dia: string, max = 3): Evento[] {
  const desde = Date.parse(`${dia}T00:00:00Z`);
  // Sin fecha de fin da NaN y no pasa el filtro.
  const fin = (e: Evento) => Date.parse(e.fin ?? '');
  return eventos
    .filter((e) => fin(e) < desde)
    .sort((a, b) => fin(b) - fin(a))
    .slice(0, max);
}

/** Los partidos terminados que empezaron antes del día, del más reciente al más antiguo. */
export function ultimosResultados(partidos: Partido[], dia: string, max = 10): Partido[] {
  const desde = Date.parse(`${dia}T00:00:00Z`);
  const t = (p: Partido) => Date.parse(p.inicio ?? '');
  return partidos
    .filter((p) => p.estado === 'terminado' && t(p) < desde)
    .sort((a, b) => t(b) - t(a))
    .slice(0, max);
}

/** Partidos que empiezan ese día (UTC), por hora de inicio. */
export function partidosDelDia(partidos: Partido[], dia: string): Partido[] {
  const desde = Date.parse(`${dia}T00:00:00Z`);
  const t = (p: Partido) => (p.inicio ? Date.parse(p.inicio) : NaN);
  return partidos.filter((p) => t(p) >= desde && t(p) < desde + DIA_MS).sort((a, b) => t(a) - t(b));
}
