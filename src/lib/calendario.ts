// Lógica pura del calendario mensual. Todo en UTC: el servidor no conoce la zona del navegador.
import type { Evento } from './pandascore';

export interface Mes {
  anio: number;
  /** 1-12 */
  mes: number;
}

/** Lee `AAAA-MM`; si falta o no es un mes válido, el mes de `hoy`. */
export function leerMes(param: string | null | undefined, hoy = new Date()): Mes {
  // Año de 1000 en adelante: Date.UTC convierte los años 0-99 en 1900-1999.
  const m = /^([1-9]\d{3})-(\d{2})$/.exec(param ?? '');
  const mes = m ? Number(m[2]) : 0;
  if (m && mes >= 1 && mes <= 12) return { anio: Number(m[1]), mes };
  return { anio: hoy.getUTCFullYear(), mes: hoy.getUTCMonth() + 1 };
}

/** El mes anterior (`-1`) o el siguiente (`1`). */
export function mesVecino({ anio, mes }: Mes, delta: number): Mes {
  const d = new Date(Date.UTC(anio, mes - 1 + delta, 1));
  return { anio: d.getUTCFullYear(), mes: d.getUTCMonth() + 1 };
}

/** `AAAA-MM`, el valor del parámetro `mes`. */
export const claveMes = ({ anio, mes }: Mes) =>
  `${String(anio).padStart(4, '0')}-${String(mes).padStart(2, '0')}`;

// Un evento sin fecha de fin ocupa solo su instante de inicio.
function toca(e: Evento, desde: number, hasta: number): boolean {
  if (!e.inicio) return false;
  const inicio = Date.parse(e.inicio);
  const fin = e.fin ? Date.parse(e.fin) : inicio;
  return inicio < hasta && fin >= desde;
}

/** Eventos cuyo intervalo de fechas toca el mes. */
export function eventosDelMes(eventos: Evento[], { anio, mes }: Mes): Evento[] {
  const desde = Date.UTC(anio, mes - 1, 1);
  const hasta = Date.UTC(anio, mes, 1);
  return eventos.filter((e) => toca(e, desde, hasta));
}

export interface Rejilla {
  /** Celdas vacías antes del día 1 (la semana empieza en lunes). */
  huecos: number;
  dias: { dia: number; conEvento: boolean }[];
}

export function rejillaDelMes(eventos: Evento[], { anio, mes }: Mes): Rejilla {
  const total = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  return {
    huecos: (new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay() + 6) % 7,
    dias: Array.from({ length: total }, (_, i) => {
      const desde = Date.UTC(anio, mes - 1, i + 1);
      return { dia: i + 1, conEvento: eventos.some((e) => toca(e, desde, desde + 86_400_000)) };
    }),
  };
}
