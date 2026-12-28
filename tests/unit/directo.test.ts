import { expect, test } from 'vitest';
import { ganador } from '../../src/lib/directo';
import type { EstadoPartido, Partido } from '../../src/lib/pandascore';

const partido = (estado: EstadoPartido, mapas: number[]): Partido => ({
  id: 1,
  eventoId: 1,
  nombre: 'A vs B',
  inicio: null,
  formato: 'BO3',
  estado,
  equipos: mapas.map((m, i) => ({ id: 10 + i, nombre: `E${i}`, logo: null, mapas: m })),
});

test('ganador: solo en un partido terminado y sin empate', () => {
  expect(ganador(partido('terminado', [1, 2]))).toBe(11);
  expect(ganador(partido('terminado', [1, 1]))).toBeUndefined();
  expect(ganador(partido('en_directo', [1, 0]))).toBeUndefined();
  expect(ganador(partido('terminado', []))).toBeUndefined();
});
