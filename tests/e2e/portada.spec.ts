import { expect, test } from '@playwright/test';

test('la portada se abre', async ({ page }) => {
  const respuesta = await page.goto('/');
  expect(respuesta?.status()).toBe(200);
  await expect(page).toHaveTitle('CS2 Overtime');
  await expect(page.getByRole('heading', { level: 1, name: 'CS2 Overtime' })).toBeVisible();
});
