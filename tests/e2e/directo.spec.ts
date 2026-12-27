import { expect, test, type Page } from '@playwright/test';

// Fixtures: el partido 5002 (evento 1001, 27 dic) está en directo, Gamma 1 - Delta 0. El 5099, también en
// juego, es de un evento de tier B. El sondeo se adelanta con el reloj de Playwright; las respuestas de
// /api/live se retocan con page.route sobre la respuesta real del servidor.
test.use({ timezoneId: 'UTC' });

interface Partido {
  id: number;
  estado: string;
  equipos: { id: number; nombre: string; logo: string | null; mapas: number }[];
}

/** Cambia lo que el navegador recibe de un endpoint propio. */
async function retocar(page: Page, ruta: string, cambio: (datos: Partido[]) => Partido[]) {
  await page.route(ruta, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    await route.fulfill({ response, json: { ...json, datos: cambio(json.datos) } });
  });
}

const conMarcador = (mapas: number[], estado = 'en_directo') => (datos: Partido[]) =>
  datos.map((p) =>
    p.id === 5002 ? { ...p, estado, equipos: p.equipos.map((e, i) => ({ ...e, mapas: mapas[i] })) } : p,
  );

/** Abre la página con el reloj controlado y deja una marca que una recarga borraría. */
async function abrir(page: Page, url: string) {
  await page.clock.install();
  await page.goto(url);
  await page.evaluate(() => ((window as unknown as { sinRecargar: boolean }).sinRecargar = true));
}

const sinRecargar = (page: Page) =>
  page.evaluate(() => (window as unknown as { sinRecargar?: boolean }).sinRecargar === true);

async function ocultar(page: Page, oculta: boolean) {
  await page.evaluate((valor) => {
    Object.defineProperty(document, 'hidden', { value: valor, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, oculta);
}

test('La portada muestra los partidos en directo', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'En directo' })).toBeVisible();
  const vivos = page.locator('#directo li.partido');
  await expect(vivos).toHaveCount(1);
  await expect(vivos.locator('.estado')).toHaveText('En directo');
  await expect(vivos.locator('.formato')).toHaveText('BO3');
  await expect(vivos.locator('.equipos li')).toHaveText([/Gamma\s*1/, /Delta\s*0/]);
  await expect(page.locator('#directo .aviso')).toBeHidden();
  await expect(page.locator('#directo .vacio')).toBeHidden();
});

test('Un partido en directo cambia de marcador sin recargar', async ({ page }) => {
  await abrir(page, '/?dia=2026-12-27');
  const enDirecto = page.locator('#directo li.partido .equipos li');
  const hoy = page.locator('#hoy li.partido .equipos li');
  await expect(enDirecto).toHaveText([/Gamma\s*1/, /Delta\s*0/]);
  await expect(hoy).toHaveText([/Gamma\s*1/, /Delta\s*0/]);

  await retocar(page, '**/api/live', conMarcador([1, 1]));
  await page.clock.runFor(30_000);

  await expect(enDirecto).toHaveText([/Gamma\s*1/, /Delta\s*1/]);
  await expect(hoy).toHaveText([/Gamma\s*1/, /Delta\s*1/]);
  await expect(page.locator('#hoy li.partido .hora')).toHaveText('15:00');
  await expect(page.locator('#directo li.partido img')).toHaveAttribute('src', 'https://cdn.example.test/gamma.png');
  expect(await sinRecargar(page)).toBe(true);
});

test('El sondeo se pausa con la pestaña oculta', async ({ page }) => {
  let consultas = 0;
  page.on('request', (r) => {
    if (new URL(r.url()).pathname === '/api/live') consultas++;
  });
  await abrir(page, '/');

  await page.clock.runFor(29_000);
  expect(consultas).toBe(0);
  await page.clock.runFor(1_000);
  await expect.poll(() => consultas).toBe(1);

  await ocultar(page, true);
  await page.clock.runFor(90_000);
  expect(consultas).toBe(1);

  await ocultar(page, false);
  await expect.poll(() => consultas).toBe(2);
  await page.clock.runFor(30_000);
  await expect.poll(() => consultas).toBe(3);
});

test('Un partido termina', async ({ page }) => {
  await abrir(page, '/?dia=2026-12-27');
  await retocar(page, '**/api/live', () => []);
  await retocar(page, '**/api/events/1001/matches', conMarcador([2, 0], 'terminado'));
  await page.clock.runFor(30_000);

  await expect(page.locator('#directo li.partido')).toHaveCount(0);
  await expect(page.locator('#directo .vacio')).toBeVisible();
  const hoy = page.locator('#hoy li.partido');
  await expect(hoy.locator('.estado')).toHaveText('Terminado');
  await expect(hoy.locator('.equipos li')).toHaveText([/Gamma\s*2/, /Delta\s*0/]);
});

test('Fallo del sondeo', async ({ page }) => {
  await abrir(page, '/');
  await page.route('**/api/live', (route) => route.fulfill({ status: 503, json: { error: 'no disponible' } }));
  await page.clock.runFor(30_000);

  await expect(page.locator('#directo .aviso')).toBeVisible();
  await expect(page.locator('#directo li.partido .equipos li')).toHaveText([/Gamma\s*1/, /Delta\s*0/]);
});

test('La ficha actualiza el marcador del partido en directo', async ({ page }) => {
  await abrir(page, '/eventos/1001');
  await retocar(page, '**/api/live', conMarcador([1, 1]));
  await page.clock.runFor(30_000);

  // Sigue en el grupo de su día: el segundo de los tres.
  const partido = page.locator('#dias section').nth(1).locator('li.partido');
  await expect(partido.locator('.equipos li')).toHaveText([/Gamma\s*1/, /Delta\s*1/]);
  await expect(partido.locator('.estado')).toHaveText('En directo');
  await expect(page.locator('li.partido')).toHaveCount(3);
  expect(await sinRecargar(page)).toBe(true);
});

test('Un partido programado empieza', async ({ page }) => {
  await abrir(page, '/eventos/1001');
  const final = page.locator('li.partido[data-id="5003"]');
  await expect(final.locator('.estado')).toHaveText('Programado');

  await retocar(page, '**/api/live', (datos) => [
    ...datos,
    { ...datos[0], id: 5003, equipos: datos[0].equipos.map((e) => ({ ...e, mapas: 0 })) },
  ]);
  await page.clock.runFor(30_000);

  await expect(final.locator('.estado')).toHaveText('En directo');
  await expect(final.locator('.equipos li')).toHaveText([/Gamma\s*0/, /Delta\s*0/]);
});
