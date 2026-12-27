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

// shortcut: con el dato caducado y la API caída cada petición reintenta la carga; añadir una espera entre reintentos si se agota el límite de PandaScore.
export async function conCache<T>(
  clave: string,
  ttl: number,
  cargar: () => Promise<T>,
): Promise<Cacheado<T>> {
  let entrada = entradas.get(clave);
  let obsoleto = false;
  if (!entrada || Date.now() - entrada.en >= ttl) {
    let carga = cargas.get(clave);
    if (!carga) {
      carga = Promise.resolve()
        .then(cargar)
        .then((datos) => {
          const nueva = { datos, en: Date.now() };
          entradas.set(clave, nueva);
          return nueva;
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
