import { expect, test } from '@playwright/test';

// Fixtures: un evento de tier S del 26 al 30 de diciembre de 2026 y uno de tier A el 10 de enero de 2027.
const DICIEMBRE = 'Copa Ficticia';
const ENERO = 'Open Inventado';

test('El calendario muestra los eventos del mes', async ({ page }) => {
  await page.goto('/calendario?mes=2026-12');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('diciembre de 2026');

  const evento = page.locator('.eventos li').filter({ hasText: DICIEMBRE });
  await expect(evento).toHaveCount(1);
  await expect(evento).toContainText('26 dic 2026');
  await expect(evento).toContainText('30 dic 2026');
  await expect(evento.locator('img')).toHaveAttribute('src', 'https://cdn.example.test/copa.png');
  await expect(page.getByText(ENERO)).toHaveCount(0);

  // Días marcados en la rejilla: del 26 al 30.
  await expect(page.locator('.rejilla .con-evento')).toHaveCount(5);
  // El torneo de tier B de diciembre no aparece.
  await expect(page.getByText('Liga Menor')).toHaveCount(0);
});

test('Al cambiar de mes cambian los eventos', async ({ page }) => {
  await page.goto('/calendario?mes=2026-12');
  await page.getByRole('link', { name: 'Mes siguiente' }).click();
  await expect(page).toHaveURL(/mes=2027-01/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('enero de 2027');
  await expect(page.locator('.eventos li').filter({ hasText: ENERO })).toHaveCount(1);
  await expect(page.getByText(DICIEMBRE)).toHaveCount(0);

  await page.getByRole('link', { name: 'Mes anterior' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('diciembre de 2026');
});

test('Mes pasado con un evento terminado', async ({ page }) => {
  // Fixtures: el evento 1005 («Major Imaginario», tier S) terminó el 15 de noviembre de 2026.
  await page.goto('/calendario?mes=2026-11');
  const evento = page.locator('.eventos li').filter({ hasText: 'Major Imaginario' });
  await expect(evento).toHaveCount(1);
  await expect(evento).toContainText('12 nov 2026');
  await expect(evento).toContainText('15 nov 2026');
  await expect(evento.locator('img')).toHaveAttribute('src', 'https://cdn.example.test/major.png');
  // El terminado de tier B de noviembre no aparece.
  await expect(page.getByText('Liga Menor')).toHaveCount(0);

  await evento.getByRole('link').click();
  await expect(page).toHaveURL(/\/eventos\/1005$/);
  const partidos = page.locator('li.partido');
  await expect(partidos).toHaveCount(3);
  await expect(partidos.locator('.estado')).toHaveText(['Terminado', 'Terminado', 'Terminado']);
  await expect(partidos.last().locator('.equipos li')).toHaveText([/Alfa\s*3/, /Gamma\s*1/]);
});

test('Mes sin eventos', async ({ page }) => {
  await page.goto('/calendario?mes=2026-06');
  await expect(page.getByText('No hay eventos este mes.')).toBeVisible();
  await expect(page.locator('.rejilla .con-evento')).toHaveCount(0);
});

test('El calendario cabe en un móvil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/calendario?mes=2026-12');
  await expect(page.locator('.rejilla .dia')).toHaveCount(31);
  const desborda = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(desborda).toBe(false);
});

test('la portada enlaza al calendario', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Calendario de eventos' }).click();
  await expect(page).toHaveURL(/\/calendario$/);
});
