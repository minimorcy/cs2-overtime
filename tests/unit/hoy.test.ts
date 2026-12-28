import { describe, expect, it } from 'vitest';
import { eventosDelDia, leerDia, partidosDelDia, ultimosResultados, ultimosTerminados } from '../../src/lib/hoy';
import type { Evento, Partido } from '../../src/lib/pandascore';

const DIA = '2026-12-27';

const partido = (id: number, inicio: string | null): Partido => ({
  id,
  eventoId: 1,
  nombre: `Partido ${id}`,
  inicio,
  formato: 'BO3',
  estado: 'programado',
  equipos: [],
});

const evento = (id: number, inicio: string | null, fin: string | null): Evento => ({
  id,
  nombre: `Evento ${id}`,
  tier: 's',
  inicio,
  fin,
  logo: null,
});

describe('hoy', () => {
  it('Partidos del día', () => {
    const partidos = [
      partido(1, '2026-12-26T23:59:59Z'),
      partido(2, '2026-12-27T18:00:00Z'),
      partido(3, '2026-12-27T00:00:00Z'),
      partido(4, '2026-12-28T00:00:00Z'),
      partido(5, null),
      partido(6, 'no es una fecha'),
    ];
    expect(partidosDelDia(partidos, DIA).map((p) => p.id)).toEqual([3, 2]);
  });

  it('Eventos que tocan el día', () => {
    const eventos = [
      evento(1, '2026-12-26T10:00:00Z', '2026-12-30T20:00:00Z'), // en curso
      evento(2, '2026-12-20T10:00:00Z', '2026-12-26T20:00:00Z'), // ya terminado
      evento(3, '2026-12-28T00:00:00Z', '2026-12-31T20:00:00Z'), // aún no ha empezado
      evento(4, '2026-12-01T10:00:00Z', null), // en curso sin fecha de fin
      evento(5, null, null),
    ];
    expect(eventosDelDia(eventos, DIA).map((e) => e.id)).toEqual([1, 4]);
  });

  it('Eventos terminados más recientes', () => {
    const eventos = [
      evento(1, '2026-10-01T10:00:00Z', '2026-10-05T20:00:00Z'), // el más antiguo: no cabe
      evento(2, '2026-12-10T10:00:00Z', '2026-12-13T20:00:00Z'),
      evento(3, '2026-11-01T10:00:00Z', '2026-11-05T20:00:00Z'),
      evento(4, '2026-11-20T10:00:00Z', '2026-12-26T23:59:59Z'),
      evento(5, '2026-12-26T10:00:00Z', '2026-12-30T20:00:00Z'), // en curso
      evento(6, '2026-12-01T10:00:00Z', null), // sin fecha de fin
    ];
    expect(ultimosTerminados(eventos, DIA).map((e) => e.id)).toEqual([4, 2, 3]);
  });

  it('Últimos partidos terminados', () => {
    const terminado = (id: number, inicio: string | null): Partido => ({ ...partido(id, inicio), estado: 'terminado' });
    const partidos = [
      // Doce terminados anteriores, del 1 al 12 de diciembre, desordenados.
      ...[7, 1, 12, 4, 9, 2, 11, 5, 3, 10, 6, 8].map((d) =>
        terminado(d, `2026-12-${String(d).padStart(2, '0')}T18:00:00Z`),
      ),
      partido(20, '2026-12-20T18:00:00Z'), // programado
      terminado(21, '2026-12-27T00:00:00Z'), // del propio día
      terminado(22, null),
    ];
    expect(ultimosResultados(partidos, DIA).map((p) => p.id)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
  });

  it('Día en la dirección', () => {
    const hoy = new Date('2026-12-28T23:30:00Z');
    expect(leerDia('2026-12-27', hoy)).toBe('2026-12-27');
    for (const malo of [null, undefined, '', 'hoy', '2026-12', '2026-13-01', '2026-02-30', '2026-12-27T10:00']) {
      expect(leerDia(malo, hoy)).toBe('2026-12-28');
    }
  });
});
