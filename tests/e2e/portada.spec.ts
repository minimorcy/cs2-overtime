import { expect, test } from '@playwright/test';

// Fixtures: el evento 1001 («Copa Ficticia», 26-30 dic 2026) tiene un partido el 26, otro el 27
// (5002, en directo, 15:00 UTC) y otro el 30. El día se fija con `?dia=`.
test.use({ timezoneId: 'UTC' });

test('la portada se abre', async ({ page }) => {
  const respuesta = await page.goto('/');
  expect(respuesta?.status()).toBe(200);
  await expect(page).toHaveTitle('CS2 Overtime');
  await expect(page.getByRole('heading', { level: 1, name: 'CS2 Overtime' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Hoy' })).toBeVisible();
});

test('La portada muestra los partidos del día grabado', async ({ page }) => {
  await page.goto('/?dia=2026-12-27');
  await expect(page.locator('#hoy').getByRole('heading', { level: 2 })).toHaveText('domingo, 27 de diciembre');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText([/Copa Ficticia/]);

  const partidos = page.locator('#hoy li.partido');
  await expect(partidos).toHaveCount(1);
  await expect(partidos.locator('.hora')).toHaveText('15:00');
  await expect(partidos.locator('.estado')).toHaveText('En directo');
  await expect(partidos.locator('.equipos li')).toHaveText([/Gamma\s*1/, /Delta\s*0/]);
});

test('Día sin partidos', async ({ page }) => {
  // El 28 el evento sigue en curso, pero no tiene partidos.
  await page.goto('/?dia=2026-12-28');
  await expect(page.locator('#hoy').getByText(/no hay partidos/i)).toBeVisible();
  await expect(page.locator('#hoy li.partido')).toHaveCount(0);
});

test('Día sin partidos con últimos resultados', async ({ page }) => {
  // El evento 1005 («Major Imaginario») terminó el 15 de noviembre con tres partidos.
  await page.goto('/?dia=2026-12-28');
  await expect(page.locator('#hoy').getByText(/no hay partidos/i)).toBeVisible();

  const resultados = page.locator('#resultados');
  await expect(resultados.getByRole('heading', { level: 2 })).toHaveText('Últimos resultados');
  await expect(resultados).toContainText('Terminó el 15 de noviembre');
  const partidos = resultados.locator('li.partido');
  await expect(partidos).toHaveCount(3);
  // El más reciente primero: la final.
  await expect(partidos.first().locator('.equipos li')).toHaveText([/Alfa\s*3/, /Gamma\s*1/]);

  await resultados.getByRole('link', { name: /Major Imaginario/ }).click();
  await expect(page).toHaveURL(/\/eventos\/1005$/);
});

test('Día con partidos sin últimos resultados', async ({ page }) => {
  await page.goto('/?dia=2026-12-27');
  await expect(page.locator('#hoy li.partido')).toHaveCount(1);
  await expect(page.locator('#resultados')).toHaveCount(0);
});

test('La portada enlaza al calendario y al evento', async ({ page }) => {
  await page.goto('/?dia=2026-12-27');
  await page.locator('#hoy').getByRole('link', { name: /Copa Ficticia/ }).click();
  await expect(page).toHaveURL(/\/eventos\/1001$/);

  await page.goto('/?dia=2026-12-27');
  await page.getByRole('link', { name: 'Calendario de eventos' }).click();
  await expect(page).toHaveURL(/\/calendario$/);
});
