import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { conCache, ESPERA_TRAS_FALLO, responder, vaciarCache } from '../../src/lib/cache';

beforeEach(() => {
  vi.useFakeTimers();
  vaciarCache();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('conCache', () => {
  it('dato vigente sin nueva carga', async () => {
    const cargar = vi.fn().mockResolvedValue('a');
    const uno = await conCache('k', 1000, cargar);
    vi.advanceTimersByTime(999);
    const dos = await conCache('k', 1000, cargar);
    expect(cargar).toHaveBeenCalledTimes(1);
    expect(dos).toEqual(uno);
    expect(dos).toMatchObject({ datos: 'a', obsoleto: false });
  });

  it('dato caducado se recarga', async () => {
    const cargar = vi.fn().mockResolvedValueOnce('a').mockResolvedValueOnce('b');
    await conCache('k', 1000, cargar);
    vi.advanceTimersByTime(1000);
    expect(await conCache('k', 1000, cargar)).toMatchObject({ datos: 'b', obsoleto: false });
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it('peticiones simultáneas comparten la carga', async () => {
    const cargar = vi.fn().mockResolvedValue('a');
    const [uno, dos] = await Promise.all([conCache('k', 1000, cargar), conCache('k', 1000, cargar)]);
    expect(cargar).toHaveBeenCalledTimes(1);
    expect(uno.datos).toBe('a');
    expect(dos.datos).toBe('a');
  });

  it('fallo con dato guardado', async () => {
    const cargar = vi.fn().mockResolvedValueOnce('a').mockRejectedValue(new Error('caída'));
    const uno = await conCache('k', 1000, cargar);
    vi.advanceTimersByTime(5000);
    expect(await conCache('k', 1000, cargar)).toEqual({ ...uno, obsoleto: true });
  });

  it('fallo reciente no se reintenta', async () => {
    const cargar = vi.fn().mockResolvedValueOnce('a').mockRejectedValue(new Error('caída'));
    const uno = await conCache('k', 1000, cargar);
    vi.advanceTimersByTime(1000);
    await conCache('k', 1000, cargar);
    vi.advanceTimersByTime(ESPERA_TRAS_FALLO - 1);
    expect(await conCache('k', 1000, cargar)).toEqual({ ...uno, obsoleto: true });
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it('pasada la espera se reintenta', async () => {
    const cargar = vi
      .fn()
      .mockResolvedValueOnce('a')
      .mockRejectedValueOnce(new Error('caída'))
      .mockResolvedValueOnce('b');
    await conCache('k', 1000, cargar);
    vi.advanceTimersByTime(1000);
    await conCache('k', 1000, cargar);
    vi.advanceTimersByTime(ESPERA_TRAS_FALLO);
    expect(await conCache('k', 1000, cargar)).toMatchObject({ datos: 'b', obsoleto: false });
    expect(cargar).toHaveBeenCalledTimes(3);
  });

  it('fallo reciente sin dato guardado', async () => {
    const cargar = vi.fn().mockRejectedValue(new Error('caída'));
    await expect(conCache('k', 1000, cargar)).rejects.toThrow('caída');
    await expect(conCache('k', 1000, cargar)).rejects.toThrow('en espera');
    expect(cargar).toHaveBeenCalledTimes(1);
  });
});

describe('responder', () => {
  it('fallo sin dato guardado', async () => {
    const res = await responder(() =>
      conCache('k', 1000, () => Promise.reject(new Error('token secreto 123'))),
    );
    expect(res.status).toBe(503);
    expect(await res.text()).not.toContain('secreto');
  });

  it('sin dato responde 404', async () => {
    expect((await responder(async () => null)).status).toBe(404);
  });
});
