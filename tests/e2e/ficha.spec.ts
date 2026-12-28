import { expect, test } from '@playwright/test';

// Fixtures: el evento 1001 («Copa Ficticia») tiene tres partidos: 5001 terminado (26 dic, 15:00 UTC),
// 5002 en directo (27 dic, 15:00 UTC) y 5003 programado y sin equipos (30 dic, 18:00 UTC).
test.use({ timezoneId: 'UTC' });

test('La ficha de un evento muestra sus partidos', async ({ page }) => {
  await page.goto('/calendario?mes=2026-12');
  await page.getByRole('link', { name: /Copa Ficticia/ }).click();
  await expect(page).toHaveURL(/\/eventos\/1001$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Copa Ficticia');

  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'sábado, 26 de diciembre',
    'domingo, 27 de diciembre',
    'miércoles, 30 de diciembre',
  ]);
  const partidos = page.locator('li.partido');
  await expect(partidos).toHaveCount(3);

  const terminado = partidos.nth(0);
  await expect(terminado.locator('.hora')).toHaveText('15:00');
  await expect(terminado.locator('.formato')).toHaveText('BO3');
  await expect(terminado.locator('.estado')).toHaveText('Terminado');
  await expect(terminado.locator('.equipos li')).toHaveText([/Alfa\s*2/, /Beta\s*1/]);
  await expect(terminado.locator('img').first()).toHaveAttribute('src', 'https://cdn.example.test/alfa.png');

  const directo = partidos.nth(1);
  await expect(directo.locator('.estado')).toHaveText('En directo');
  await expect(directo.locator('.equipos li')).toHaveText([/Gamma\s*1/, /Delta\s*0/]);

  // Partido sin equipos definidos: se ve su nombre y no hay marcador.
  const programado = partidos.nth(2);
  await expect(programado.locator('.estado')).toHaveText('Programado');
  await expect(programado.locator('.formato')).toHaveText('BO5');
  await expect(programado).toContainText('Final: TBD vs TBD');
  await expect(programado.locator('.mapas')).toHaveCount(0);
});

test.describe('en Tokio', () => {
  test.use({ timezoneId: 'Asia/Tokyo' });

  test('La ficha usa la zona horaria del navegador', async ({ page }) => {
    await page.goto('/eventos/1001');
    await expect(page.locator('#zona')).toContainText('Asia/Tokyo');
    // 15:00 UTC del 26 son las 00:00 del 27 en Tokio; 18:00 UTC del 30, las 03:00 del 31.
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'domingo, 27 de diciembre',
      'lunes, 28 de diciembre',
      'jueves, 31 de diciembre',
    ]);
    await expect(page.locator('.hora')).toHaveText(['00:00', '00:00', '03:00']);
  });
});

test('Volver al calendario', async ({ page }) => {
  await page.goto('/eventos/1001');
  // En `main`: la cabecera tiene otro enlace «Calendario», sin mes.
  await page.getByRole('main').getByRole('link', { name: 'Calendario' }).click();
  await expect(page).toHaveURL(/\/calendario\?mes=2026-12$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('diciembre de 2026');
});

test('Evento desconocido', async ({ page }) => {
  // 1002 existe en las fixtures pero es de tier B.
  for (const id of ['999999', 'abc', '1002']) {
    const respuesta = await page.goto(`/eventos/${id}`);
    expect(respuesta?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Evento no encontrado');
    await expect(page.getByRole('main').getByRole('link', { name: 'Calendario' })).toHaveAttribute('href', '/calendario');
  }
});

test('La ficha cabe en un móvil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/eventos/1001');
  await expect(page.locator('li.partido')).toHaveCount(3);
  const desborda = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(desborda).toBe(false);
});
