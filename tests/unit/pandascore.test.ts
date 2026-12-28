import { afterEach, expect, test, vi } from 'vitest';
import {
  aEvento,
  aPartido,
  obtenerEnDirecto,
  obtenerEventos,
  obtenerPartidos,
  type PsPartido,
} from '../../src/lib/pandascore';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const enJuego: PsPartido = {
  id: 7,
  tournament_id: 1,
  name: 'A vs B',
  status: 'running',
  number_of_games: 3,
  scheduled_at: '2026-12-27T15:00:00Z',
  opponents: [
    { opponent: { id: 10, name: 'A', image_url: 'a.png' } },
    { opponent: { id: 20, name: 'B', image_url: null } },
  ],
  // En otro orden que opponents: el marcador se cruza por team_id.
  results: [
    { team_id: 20, score: 0 },
    { team_id: 10, score: 1 },
  ],
};

test('Torneo convertido a evento', () => {
  expect(
    aEvento({
      id: 1,
      name: 'Playoffs',
      tier: 's',
      begin_at: '2026-12-26T12:00:00Z',
      end_at: '2026-12-30T22:00:00Z',
      league: { name: 'Copa', image_url: 'copa.png' },
      serie: { full_name: 'Invierno 2026' },
    }),
  ).toEqual({
    id: 1,
    nombre: 'Copa Invierno 2026: Playoffs',
    tier: 's',
    inicio: '2026-12-26T12:00:00Z',
    fin: '2026-12-30T22:00:00Z',
    logo: 'copa.png',
  });
});

test('Partido en juego convertido', () => {
  expect(aPartido(enJuego)).toEqual({
    id: 7,
    eventoId: 1,
    nombre: 'A vs B',
    inicio: '2026-12-27T15:00:00Z',
    formato: 'BO3',
    estado: 'en_directo',
    equipos: [
      { id: 10, nombre: 'A', logo: 'a.png', mapas: 1 },
      { id: 20, nombre: 'B', logo: null, mapas: 0 },
    ],
  });
});

test('Partido sin rivales definidos', () => {
  const p = aPartido({ ...enJuego, status: 'not_started', opponents: null, results: null });
  expect(p.equipos).toEqual([]);
  expect(p.estado).toBe('programado');
});

test('Torneos de tier inferior descartados', async () => {
  vi.stubEnv('PANDASCORE_MOCK', '');
  vi.stubEnv('PANDASCORE_TOKEN', 'clave');
  const torneo = (id: number, tier: string | null) => ({ id, name: `T${id}`, tier });
  const fetchFalso = vi.fn(async (url: string) =>
    Response.json(
      url.includes('running')
        ? [torneo(1, 's'), torneo(2, 'b')]
        : url.includes('upcoming')
          ? [torneo(3, 'a'), torneo(4, null)]
          : [torneo(5, 's'), torneo(6, 'c')],
    ),
  );
  vi.stubGlobal('fetch', fetchFalso);

  expect((await obtenerEventos()).map((e) => e.id)).toEqual([1, 3, 5]);
  expect(fetchFalso.mock.calls[0][0]).toContain('filter[tier]=s,a');
});

test('Petición de terminados acotada a 90 días', async () => {
  vi.stubEnv('PANDASCORE_MOCK', '');
  vi.stubEnv('PANDASCORE_TOKEN', 'clave');
  const fetchFalso = vi.fn<(url: string) => Promise<Response>>(async () => Response.json([]));
  vi.stubGlobal('fetch', fetchFalso);

  await obtenerEventos();
  const url = fetchFalso.mock.calls.map((c) => c[0]).find((u) => u.includes('tournaments/past'));
  expect(url).toContain('filter[tier]=s,a');
  expect(url).toContain('sort=-end_at');
  const [, desde, hasta] = /range\[end_at\]=([^,&]+),([^&]+)/.exec(url ?? '') ?? [];
  expect(Date.parse(hasta) - Date.parse(desde)).toBe(90 * 86_400_000);
  expect(Math.abs(Date.now() - Date.parse(hasta))).toBeLessThan(60_000);
});

test('Eventos terminados desde fixtures', async () => {
  vi.stubEnv('PANDASCORE_MOCK', '1');
  const eventos = await obtenerEventos();
  // 1005 es el terminado de tier S; 1006, el terminado de tier B.
  expect(eventos.find((e) => e.id === 1005)).toMatchObject({ tier: 's', fin: '2026-11-15T22:00:00Z' });
  expect(eventos.some((e) => e.id === 1006)).toBe(false);
});

test('Torneos y partidos desde fixtures', async () => {
  vi.stubEnv('PANDASCORE_MOCK', '1');
  vi.stubEnv('PANDASCORE_TOKEN', '');
  const fetchFalso = vi.fn();
  vi.stubGlobal('fetch', fetchFalso);

  const eventos = await obtenerEventos();
  expect(eventos.map((e) => e.tier)).toEqual(['s', 'a', 's']);

  const partidos = await obtenerPartidos(eventos[0].id);
  expect(partidos.length).toBeGreaterThan(0);
  expect(partidos.every((p) => p.eventoId === eventos[0].id)).toBe(true);
  expect(partidos.some((p) => p.estado === 'en_directo')).toBe(true);
  expect(fetchFalso).not.toHaveBeenCalled();
});

test('Falta la clave', async () => {
  vi.stubEnv('PANDASCORE_MOCK', '');
  vi.stubEnv('PANDASCORE_TOKEN', '');
  await expect(obtenerEventos()).rejects.toThrow('PANDASCORE_TOKEN');
});

test('Partidos en juego desde fixtures', async () => {
  vi.stubEnv('PANDASCORE_MOCK', '1');
  const partidos = await obtenerEnDirecto();
  expect(partidos.length).toBeGreaterThan(0);
  expect(partidos.every((p) => p.estado === 'en_directo')).toBe(true);
});
