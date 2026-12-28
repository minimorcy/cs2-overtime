import { expect, test, type Page } from '@playwright/test';

// Fixtures: en el evento 1001 (tier S, diciembre) el partido 5001 terminó Alfa 2 - Beta 1 y el 5002 está en
// directo, Gamma 1 - Delta 0. El evento de enero de 2027 es de tier A.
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

/** Claridad (media de r, g, b) del fondo y del texto de la página. */
const claridad = (page: Page) =>
  page.evaluate(() => {
    const { backgroundColor, color } = getComputedStyle(document.body);
    const media = (rgb: string) => {
      const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
      return (r + g + b) / 3;
    };
    return { fondo: media(backgroundColor), texto: media(color) };
  });

test('La cabecera lleva a la portada y al calendario', async ({ page }) => {
  await page.goto('/eventos/1001');
  const nav = page.getByRole('navigation', { name: 'Principal' });
  const calendario = nav.getByRole('link', { name: 'Calendario' });
  const inicio = nav.getByRole('link', { name: 'Inicio' });

  await calendario.click();
  await expect(page).toHaveURL(/\/calendario$/);
  await expect(calendario).toHaveAttribute('aria-current', 'page');

  await inicio.click();
  await expect(page).toHaveURL('/');
  await expect(inicio).toHaveAttribute('aria-current', 'page');
});

test('Tema oscuro y tema claro', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const oscuro = await claridad(page);
  expect(oscuro.fondo).toBeLessThan(80);
  expect(oscuro.texto).toBeGreaterThan(180);

  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const claro = await claridad(page);
  expect(claro.fondo).toBeGreaterThan(180);
  expect(claro.texto).toBeLessThan(80);
});

test('El ganador de un partido terminado va destacado', async ({ page }) => {
  await page.goto('/eventos/1001');
  const ganadorTerminado = page.locator('li.partido[data-id="5001"] .equipos li.ganador');
  await expect(ganadorTerminado).toHaveCount(1);
  await expect(ganadorTerminado).toContainText('Alfa');

  const enDirecto = page.locator('li.partido[data-id="5002"]');
  await expect(enDirecto).toHaveCount(1);
  await expect(enDirecto.locator('.equipos li.ganador')).toHaveCount(0);
});

test('El ganador se destaca al terminar el partido sin recargar', async ({ page }) => {
  await abrir(page, '/?dia=2026-12-27');
  const ganador = page.locator('#hoy li.partido .equipos li.ganador');
  await expect(page.locator('#hoy li.partido')).toHaveCount(1);
  await expect(ganador).toHaveCount(0);

  await retocar(page, '**/api/live', () => []);
  await retocar(page, '**/api/events/1001/matches', conMarcador([2, 0], 'terminado'));
  await page.clock.runFor(30_000);

  await expect(ganador).toHaveCount(1);
  await expect(ganador).toContainText('Gamma');
  expect(await sinRecargar(page)).toBe(true);
});

test('Insignia de tier en el calendario', async ({ page }) => {
  await page.goto('/calendario?mes=2026-12');
  await expect(page.locator('.eventos li').filter({ hasText: 'Copa Ficticia' }).locator('.tier')).toHaveText('Tier S');

  await page.goto('/calendario?mes=2027-01');
  await expect(page.locator('.eventos li').filter({ hasText: 'Open Inventado' }).locator('.tier')).toHaveText('Tier A');
});

test('La portada cabe en un móvil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/?dia=2026-12-27');
  await expect(page.locator('#hoy li.partido')).toHaveCount(1);
  const desborda = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(desborda).toBe(false);
});
