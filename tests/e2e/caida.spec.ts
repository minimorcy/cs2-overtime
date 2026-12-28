import { rmSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { SENAL_CAIDA, URL_CAIDA } from '../../playwright.config';

// Servidor aparte (ver playwright.config.ts) con CACHE_TTL_MS=0: todo dato se recarga en cada petición,
// así que al crear el archivo señal la siguiente petición ya encuentra la API caída.
test.use({ baseURL: URL_CAIDA, timezoneId: 'UTC' });
test.describe.configure({ mode: 'serial' });

const AVISO = 'No se han podido actualizar los datos: se muestran los últimos guardados.';
const PAGINAS = ['/?dia=2026-12-27', '/calendario?mes=2026-12', '/eventos/1001'];

test.beforeAll(async ({ request }) => {
  rmSync(SENAL_CAIDA, { force: true });
  // Con la API en pie se cargan los datos que luego se sirven como «anteriores».
  for (const pagina of PAGINAS) expect((await request.get(URL_CAIDA + pagina)).ok()).toBe(true);
  writeFileSync(SENAL_CAIDA, '');
});
test.afterAll(() => rmSync(SENAL_CAIDA, { force: true }));

test('Con la API caída se ven el aviso y los datos anteriores', async ({ page }) => {
  await page.goto(PAGINAS[0]);
  await expect(page.locator('#hoy .aviso')).toHaveText(AVISO);
  await expect(page.locator('#hoy li.partido .equipos li')).toHaveText([/Gamma\s*1/, /Delta\s*0/]);
  await expect(page.locator('#directo .aviso')).toBeVisible();
  await expect(page.locator('#directo li.partido .equipos li')).toHaveText([/Gamma\s*1/, /Delta\s*0/]);

  await page.goto(PAGINAS[1]);
  await expect(page.locator('.aviso')).toHaveText(AVISO);
  await expect(page.locator('.eventos a[href="/eventos/1001"]')).toBeVisible();

  await page.goto(PAGINAS[2]);
  await expect(page.locator('.aviso')).toHaveText(AVISO);
  await expect(page.locator('li.partido')).toHaveCount(3);
});

test('Endpoints con la API caída', async ({ request }) => {
  for (const ruta of ['/api/events', '/api/live']) {
    const res = await request.get(ruta);
    expect(res.status()).toBe(200);
    const cuerpo = await res.json();
    expect(cuerpo.obsoleto).toBe(true);
    expect(cuerpo.datos.length).toBeGreaterThan(0);
  }
});
