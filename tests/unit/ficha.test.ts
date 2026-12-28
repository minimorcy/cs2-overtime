import { expect, test } from 'vitest';
import { agruparPorDia, tituloDia } from '../../src/lib/ficha';

const p = (id: number, inicio: string | null) => ({ id, inicio });
const resumen = (grupos: ReturnType<typeof agruparPorDia<ReturnType<typeof p>>>) =>
  grupos.map((g) => [g.dia, g.items.map((i) => i.id)]);

test('Agrupación por día: grupos en orden cronológico y partidos por hora de inicio', () => {
  const grupos = agruparPorDia(
    [
      p(3, '2026-12-27T15:00:00Z'),
      p(2, '2026-12-26T18:00:00Z'),
      p(1, '2026-12-26T15:00:00Z'),
      p(4, '2026-12-30T18:00:00Z'),
    ],
    'UTC',
  );
  expect(resumen(grupos)).toEqual([
    ['2026-12-26', [1, 2]],
    ['2026-12-27', [3]],
    ['2026-12-30', [4]],
  ]);
});

test('Partido sin fecha: queda en un grupo «Sin fecha» al final', () => {
  const grupos = agruparPorDia([p(1, null), p(2, '2026-12-26T15:00:00Z'), p(3, 'no es una fecha')], 'UTC');
  expect(resumen(grupos)).toEqual([
    ['2026-12-26', [2]],
    [null, [1, 3]],
  ]);
  expect(tituloDia(grupos[1].dia)).toBe('Sin fecha');
});

test('El día depende de la zona horaria', () => {
  const partidos = [p(1, '2026-12-26T15:00:00Z'), p(2, '2026-12-26T23:00:00Z')];
  expect(resumen(agruparPorDia(partidos, 'UTC'))).toEqual([['2026-12-26', [1, 2]]]);
  expect(resumen(agruparPorDia(partidos, 'Europe/Madrid'))).toEqual([
    ['2026-12-26', [1]],
    ['2026-12-27', [2]],
  ]);
});

test('sin partidos no hay grupos', () => {
  expect(agruparPorDia([], 'UTC')).toEqual([]);
});

test('título del día', () => {
  expect(tituloDia('2026-12-26')).toBe('sábado, 26 de diciembre');
});
