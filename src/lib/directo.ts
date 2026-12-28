// Directo en el navegador: sondeo de /api/live y repintado de los partidos de la página.
import type { EstadoPartido, Partido } from './pandascore';

export const ESTADOS: Record<EstadoPartido, string> = {
  programado: 'Programado',
  en_directo: 'En directo',
  terminado: 'Terminado',
  cancelado: 'Cancelado',
  aplazado: 'Aplazado',
};

/** El equipo con más mapas de un partido terminado; `undefined` si no ha terminado o hay empate. */
export function ganador(p: Partido): number | undefined {
  if (p.estado !== 'terminado') return undefined;
  const max = Math.max(...p.equipos.map((e) => e.mapas));
  const primeros = p.equipos.filter((e) => e.mapas === max);
  return primeros.length === 1 ? primeros[0].id : undefined;
}

const INTERVALO = 30_000;
const fmtHora = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' });

function el<K extends keyof HTMLElementTagNameMap>(etiqueta: K, clase: string, texto = '') {
  const e = document.createElement(etiqueta);
  e.className = clase;
  e.textContent = texto;
  return e;
}

/** Mismo marcado que `src/components/Partido.astro`: si cambia uno, cambia el otro. */
export function crearPartido(p: Partido): HTMLLIElement {
  const li = el('li', 'partido');
  li.dataset.id = String(p.id);
  li.dataset.evento = String(p.eventoId);
  if (p.inicio) li.dataset.inicio = p.inicio;

  const meta = el('p', 'meta');
  if (p.inicio && !Number.isNaN(Date.parse(p.inicio))) {
    const hora = el('time', 'hora', fmtHora.format(new Date(p.inicio)));
    hora.dateTime = p.inicio;
    meta.append(hora);
  }
  meta.append(el('span', 'formato', p.formato), el('span', `estado ${p.estado}`, ESTADOS[p.estado]));
  li.append(meta);

  if (p.equipos.length === 0) {
    li.append(el('p', 'nombre', p.nombre));
    return li;
  }
  const equipos = el('ul', 'equipos');
  for (const e of p.equipos) {
    const fila = el('li', e.id === ganador(p) ? 'ganador' : '');
    if (e.logo) {
      const img = el('img', '');
      img.src = e.logo;
      img.alt = '';
      img.width = img.height = 28;
      fila.append(img);
    } else {
      fila.append(el('span', 'sin-logo'));
    }
    fila.append(el('span', 'nombre', e.nombre));
    if (p.estado === 'en_directo' || p.estado === 'terminado') fila.append(el('strong', 'mapas', String(e.mapas)));
    equipos.append(fila);
  }
  li.append(equipos);
  return li;
}

/** Partidos pintados fuera de la sección «En directo» (lista «Hoy» y ficha). */
const pintados = () =>
  [...document.querySelectorAll<HTMLElement>('li.partido[data-id]')].filter((li) => !li.closest('#directo'));

const esDirecto = (li: HTMLElement) => li.querySelector('.estado.en_directo') !== null;

async function aplicar(vivos: Partido[]) {
  document.querySelector('#directo .partidos')?.replaceChildren(...vivos.map(crearPartido));
  const vacio = document.querySelector<HTMLElement>('#directo .vacio');
  if (vacio) vacio.hidden = vivos.length > 0;

  const porId = new Map(vivos.map((p) => [String(p.id), p]));
  const acabados = new Set<string>();
  for (const li of pintados()) {
    const vivo = porId.get(li.dataset.id ?? '');
    if (vivo) li.replaceWith(crearPartido(vivo));
    else if (esDirecto(li) && li.dataset.evento) acabados.add(li.dataset.evento);
  }

  // Un partido que ya no está en juego: su estado y resultado finales salen de los partidos de su evento.
  // Si esa caché (60 s) aún lo da en directo, sigue marcado y se reintenta en la siguiente consulta.
  for (const evento of acabados) {
    const res = await fetch(`/api/events/${evento}/matches`);
    if (!res.ok) continue;
    const { datos } = (await res.json()) as { datos: Partido[] };
    const finales = new Map(datos.map((p) => [String(p.id), p]));
    for (const li of pintados()) {
      const p = finales.get(li.dataset.id ?? '');
      if (p && esDirecto(li) && !porId.has(String(p.id))) li.replaceWith(crearPartido(p));
    }
  }
}

/** Consulta `/api/live` cada 30 s mientras la pestaña está visible, y al volver a ella. */
export function iniciarDirecto() {
  const aviso = document.querySelector<HTMLElement>('#directo .aviso');
  let reloj: ReturnType<typeof setInterval> | undefined;

  const consultar = async () => {
    let alDia = false;
    try {
      const res = await fetch('/api/live');
      if (res.ok) {
        const r = (await res.json()) as { datos: Partido[]; obsoleto: boolean };
        alDia = !r.obsoleto;
        await aplicar(r.datos);
      }
    } catch {
      // Sin red o respuesta rota: se conserva lo pintado y se avisa.
      alDia = false;
    }
    if (aviso) aviso.hidden = alDia;
  };

  const ajustar = () => {
    clearInterval(reloj);
    reloj = document.hidden ? undefined : setInterval(consultar, INTERVALO);
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void consultar();
    ajustar();
  });
  ajustar();
}
