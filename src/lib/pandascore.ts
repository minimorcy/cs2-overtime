// Cliente de servidor de PandaScore: nunca lo importes desde código que llegue al navegador.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

export type Tier = 's' | 'a';
export type EstadoPartido = 'programado' | 'en_directo' | 'terminado' | 'cancelado' | 'aplazado';

export interface Evento {
  id: number;
  nombre: string;
  tier: Tier;
  inicio: string | null;
  fin: string | null;
  logo: string | null;
}

export interface Equipo {
  id: number;
  nombre: string;
  logo: string | null;
  /** Mapas ganados en el partido. */
  mapas: number;
}

export interface Partido {
  id: number;
  eventoId: number;
  nombre: string;
  inicio: string | null;
  /** BO1, BO3, BO5… */
  formato: string;
  estado: EstadoPartido;
  equipos: Equipo[];
}

// Solo los campos de PandaScore que se usan.
export interface PsTorneo {
  id: number;
  name: string;
  tier?: string | null;
  begin_at?: string | null;
  end_at?: string | null;
  league?: { name: string; image_url?: string | null } | null;
  serie?: { full_name?: string | null } | null;
}

export interface PsPartido {
  id: number;
  tournament_id: number;
  name: string;
  status: string;
  number_of_games: number;
  scheduled_at?: string | null;
  begin_at?: string | null;
  opponents?: { opponent: { id: number; name: string; image_url?: string | null } }[] | null;
  results?: { team_id: number; score: number }[] | null;
}

const ESTADOS: Record<string, EstadoPartido> = {
  not_started: 'programado',
  running: 'en_directo',
  finished: 'terminado',
  canceled: 'cancelado',
  postponed: 'aplazado',
};

export function esTierImportante(tier: string | null | undefined): tier is Tier {
  return tier === 's' || tier === 'a';
}

/** Convierte un torneo de tier S o A; el tier ya debe estar filtrado. */
export function aEvento(t: PsTorneo): Evento {
  const serie = [t.league?.name, t.serie?.full_name].filter(Boolean).join(' ');
  return {
    id: t.id,
    nombre: serie ? `${serie}: ${t.name}` : t.name,
    tier: t.tier as Tier,
    inicio: t.begin_at ?? null,
    fin: t.end_at ?? null,
    logo: t.league?.image_url ?? null,
  };
}

export function aPartido(m: PsPartido): Partido {
  return {
    id: m.id,
    eventoId: m.tournament_id,
    nombre: m.name,
    inicio: m.scheduled_at ?? m.begin_at ?? null,
    formato: `BO${m.number_of_games}`,
    estado: ESTADOS[m.status] ?? 'programado',
    equipos: (m.opponents ?? []).map(({ opponent: o }) => ({
      id: o.id,
      nombre: o.name,
      logo: o.image_url ?? null,
      mapas: m.results?.find((r) => r.team_id === o.id)?.score ?? 0,
    })),
  };
}

const BASE = 'https://api.pandascore.co/csgo';

// shortcut: una sola página de 100 resultados, paginar si un torneo o el calendario la superan.
async function pedir<T>(ruta: string, filtro = ''): Promise<T[]> {
  if (process.env.PANDASCORE_MOCK === '1') {
    // API simulada caída: mientras exista el archivo señal, toda petición falla.
    const caida = process.env.PANDASCORE_MOCK_CAIDA;
    if (caida && existsSync(caida)) throw new Error(`PandaScore simulado caído en ${ruta}`);
    // Las fixtures no filtran: lo hace quien llama.
    return JSON.parse(await readFile(`tests/fixtures/${ruta.replaceAll('/', '_')}.json`, 'utf8'));
  }
  // process.env en producción; import.meta.env cubre el .env de `astro dev`.
  const token = process.env.PANDASCORE_TOKEN ?? import.meta.env?.PANDASCORE_TOKEN;
  if (!token) throw new Error('Falta la variable de entorno PANDASCORE_TOKEN');
  const res = await fetch(`${BASE}/${ruta}?per_page=100${filtro}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`PandaScore respondió ${res.status} en ${ruta}`);
  return res.json();
}

/** Los torneos terminados se piden hasta estos días atrás: hay cientos y solo se lee una página. */
export const DIAS_TERMINADOS = 90;

/** Torneos de tier S y A en curso, próximos y terminados en los últimos 90 días. */
export async function obtenerEventos(): Promise<Evento[]> {
  const tier = '&filter[tier]=s,a';
  const ahora = Date.now();
  const desde = new Date(ahora - DIAS_TERMINADOS * 86_400_000).toISOString();
  const [enCurso, proximos, terminados] = await Promise.all([
    pedir<PsTorneo>('tournaments/running', `${tier}&sort=begin_at`),
    pedir<PsTorneo>('tournaments/upcoming', `${tier}&sort=begin_at`),
    // Los más recientes primero: con sort=begin_at la página traería los más antiguos.
    pedir<PsTorneo>(
      'tournaments/past',
      `${tier}&range[end_at]=${desde},${new Date(ahora).toISOString()}&sort=-end_at`,
    ),
  ]);
  return [...enCurso, ...proximos, ...terminados].filter((t) => esTierImportante(t.tier)).map(aEvento);
}

/** Partidos de un torneo, por orden de inicio. */
export async function obtenerPartidos(eventoId: number): Promise<Partido[]> {
  const partidos = await pedir<PsPartido>(
    'matches',
    `&filter[tournament_id]=${eventoId}&sort=scheduled_at`,
  );
  return partidos.filter((m) => m.tournament_id === eventoId).map(aPartido);
}

/** Partidos en juego de cualquier torneo; el filtro de tier lo hace quien llama. */
export async function obtenerEnDirecto(): Promise<Partido[]> {
  const partidos = await pedir<PsPartido>('matches/running', '&sort=begin_at');
  return partidos.map(aPartido).filter((p) => p.estado === 'en_directo');
}
