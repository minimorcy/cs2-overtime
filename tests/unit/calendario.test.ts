import { expect, test } from 'vitest';
import { claveMes, eventosDelMes, leerMes, mesVecino, rejillaDelMes } from '../../src/lib/calendario';
import type { Evento } from '../../src/lib/pandascore';

const evento = (inicio: string | null, fin: string | null): Evento => ({
  id: 1,
  nombre: 'Evento',
  tier: 's',
  inicio,
  fin,
  logo: null,
});

const marcados = (e: Evento, anio: number, mes: number) =>
  rejillaDelMes([e], { anio, mes })
    .dias.filter((d) => d.conEvento)
    .map((d) => d.dia);

test('Evento que cruza de mes: aparece en los dos meses', () => {
  const e = evento('2026-12-30T12:00:00Z', '2027-01-02T20:00:00Z');
  expect(eventosDelMes([e], { anio: 2026, mes: 12 })).toEqual([e]);
  expect(eventosDelMes([e], { anio: 2027, mes: 1 })).toEqual([e]);
  expect(eventosDelMes([e], { anio: 2026, mes: 11 })).toEqual([]);
  expect(eventosDelMes([e], { anio: 2027, mes: 2 })).toEqual([]);
  expect(marcados(e, 2026, 12)).toEqual([30, 31]);
  expect(marcados(e, 2027, 1)).toEqual([1, 2]);
});

test('Evento sin fecha de fin: solo el mes y el día de su inicio', () => {
  const e = evento('2027-01-31T10:00:00Z', null);
  expect(eventosDelMes([e], { anio: 2027, mes: 1 })).toEqual([e]);
  expect(eventosDelMes([e], { anio: 2027, mes: 2 })).toEqual([]);
  expect(marcados(e, 2027, 1)).toEqual([31]);
});

test('Evento sin fecha de inicio: no aparece', () => {
  expect(eventosDelMes([evento(null, '2027-01-31T10:00:00Z')], { anio: 2027, mes: 1 })).toEqual([]);
});

test('Parámetro de mes inválido: se usa el mes actual', () => {
  const hoy = new Date('2026-12-27T23:30:00Z');
  const actual = { anio: 2026, mes: 12 };
  for (const param of [null, undefined, '', '2026-13', '2026-00', '2026-1', 'abc', '2026-12-01', '0026-12']) {
    expect(leerMes(param, hoy)).toEqual(actual);
  }
  expect(leerMes('2027-01', hoy)).toEqual({ anio: 2027, mes: 1 });
});

test('Cambio de año', () => {
  expect(mesVecino({ anio: 2026, mes: 12 }, 1)).toEqual({ anio: 2027, mes: 1 });
  expect(mesVecino({ anio: 2027, mes: 1 }, -1)).toEqual({ anio: 2026, mes: 12 });
  expect(claveMes({ anio: 2027, mes: 1 })).toBe('2027-01');
});

test('la rejilla empieza en lunes y tiene los días del mes', () => {
  // El 1 de diciembre de 2026 es martes; febrero de 2027 tiene 28 días y empieza en lunes.
  expect(rejillaDelMes([], { anio: 2026, mes: 12 })).toMatchObject({ huecos: 1 });
  expect(rejillaDelMes([], { anio: 2026, mes: 12 }).dias).toHaveLength(31);
  const febrero = rejillaDelMes([], { anio: 2027, mes: 2 });
  expect(febrero.huecos).toBe(0);
  expect(febrero.dias).toHaveLength(28);
});
