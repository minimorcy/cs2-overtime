import { expect, test } from '@playwright/test';

// La app corre con PANDASCORE_MOCK=1: los datos son los de tests/fixtures/.

test('eventos', async ({ request }) => {
  const res = await request.get('/api/events');
  expect(res.status()).toBe(200);
  const { datos, obsoleto } = await res.json();
  expect(obsoleto).toBe(false);
  expect(datos.map((e: { id: number }) => e.id)).toEqual([1001, 1003, 1005]);
});

test('partidos de un evento', async ({ request }) => {
  const res = await request.get('/api/events/1001/matches');
  expect(res.status()).toBe(200);
  const { datos } = await res.json();
  expect(datos.map((p: { id: number }) => p.id)).toEqual([5001, 5002, 5003]);
});

test('evento desconocido', async ({ request }) => {
  // 1002 existe en las fixtures pero es de tier B.
  for (const id of ['1002', '999999', 'abc']) {
    expect((await request.get(`/api/events/${id}/matches`)).status()).toBe(404);
  }
});

test('directo', async ({ request }) => {
  const res = await request.get('/api/live');
  expect(res.status()).toBe(200);
  const { datos } = await res.json();
  expect(datos).toHaveLength(1);
  expect(datos[0]).toMatchObject({ id: 5002, eventoId: 1001, estado: 'en_directo' });
});

test('salud', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ estado: 'ok' });
});
