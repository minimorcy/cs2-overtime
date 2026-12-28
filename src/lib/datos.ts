// Datos de PandaScore pasados por la caché: lo que sirven los endpoints propios.
import { conCache, TTL } from './cache';
import { obtenerEnDirecto, obtenerEventos, obtenerPartidos } from './pandascore';

export const eventos = () => conCache('eventos', TTL.eventos, obtenerEventos);

/** Partidos de un evento de tier S o A; `null` si el id no es de uno de ellos. */
export async function partidosDe(eventoId: number) {
  // Solo ids conocidos: un visitante no puede llenar la caché ni gastar el límite con ids arbitrarios.
  if (!(await eventos()).datos.some((e) => e.id === eventoId)) return null;
  return conCache(`partidos:${eventoId}`, TTL.partidos, () => obtenerPartidos(eventoId));
}

/** Partidos en juego de los eventos de tier S y A. */
export const enDirecto = () =>
  conCache('directo', TTL.directo, async () => {
    const ids = new Set((await eventos()).datos.map((e) => e.id));
    return (await obtenerEnDirecto()).filter((p) => ids.has(p.eventoId));
  });
