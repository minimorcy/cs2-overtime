// Caché en memoria del servidor: evita que cada visitante provoque una petición a PandaScore.

export interface Cacheado<T> {
  datos: T;
  /** La última carga falló y se sirve el dato guardado. */
  obsoleto: boolean;
  /** Cuándo se cargó el dato (ISO 8601). */
  actualizado: string;
}

/** Tiempo de vida por tipo de dato, en milisegundos. */
export const TTL = { eventos: 10 * 60_000, partidos: 60_000, directo: 20_000 };

interface Entrada {
  datos: unknown;
  en: number;
}

const entradas = new Map<string, Entrada>();
const cargas = new Map<string, Promise<Entrada>>();
/** Cuándo falló la última carga de cada clave. */
const fallos = new Map<string, number>();

/** Tras un fallo no se reintenta la carga hasta pasado este tiempo: con PandaScore caído o el límite agotado, los visitantes no multiplican las peticiones. */
export const ESPERA_TRAS_FALLO = 30_000;

export async function conCache<T>(
  clave: string,
  ttl: number,
  cargar: () => Promise<T>,
): Promise<Cacheado<T>> {
  // CACHE_TTL_MS fuerza la caducidad de todo; es para pruebas (los e2e de la API caída usan 0).
  const forzado = process.env.CACHE_TTL_MS;
  if (forzado && Number(forzado) >= 0) ttl = Number(forzado);

  let entrada = entradas.get(clave);
  let obsoleto = false;
  if (Date.now() - (fallos.get(clave) ?? -Infinity) < ESPERA_TRAS_FALLO) {
    if (!entrada) throw new Error(`[cache] ${clave}: en espera tras un fallo`);
    obsoleto = true;
  } else if (!entrada || Date.now() - entrada.en >= ttl) {
    let carga = cargas.get(clave);
    if (!carga) {
      carga = Promise.resolve()
        .then(cargar)
        .then((datos) => {
          const nueva = { datos, en: Date.now() };
          entradas.set(clave, nueva);
          fallos.delete(clave);
          return nueva;
        })
        .catch((error) => {
          fallos.set(clave, Date.now());
          throw error;
        })
        .finally(() => cargas.delete(clave));
      cargas.set(clave, carga);
    }
    try {
      entrada = await carga;
    } catch (error) {
      if (!entrada) throw error;
      console.error(`[cache] ${clave}: se sirve el dato guardado.`, error);
      obsoleto = true;
    }
  }
  return {
    datos: entrada.datos as T,
    obsoleto,
    actualizado: new Date(entrada.en).toISOString(),
  };
}

/** Solo para tests. */
export function vaciarCache(): void {
  entradas.clear();
  cargas.clear();
  fallos.clear();
}

const json = (cuerpo: unknown, status = 200) =>
  Response.json(cuerpo, { status, headers: { 'Cache-Control': 'no-store' } });

/** Respuesta de un endpoint: el dato, 404 si no existe (`null`) o 503 genérico si no hay nada que servir. */
export async function responder(cargar: () => Promise<Cacheado<unknown> | null>): Promise<Response> {
  try {
    const resultado = await cargar();
    return resultado ? json(resultado) : json({ error: 'No encontrado' }, 404);
  } catch (error) {
    // El detalle se queda en el log del servidor.
    console.error('[api]', error);
    return json({ error: 'Datos no disponibles ahora mismo' }, 503);
  }
}
