import { defineConfig, devices } from '@playwright/test';

const url = 'http://127.0.0.1:4321';
export const URL_CAIDA = 'http://127.0.0.1:4322';
/** Mientras este archivo existe, la API simulada del servidor de la caída falla. */
export const SENAL_CAIDA = 'tests/fixtures/.caida';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: url },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm run build && npm run start',
      url,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      // PANDASCORE_MOCK=1: la app sirve tests/fixtures/ en vez de llamar a PandaScore
      env: { PANDASCORE_MOCK: '1', HOST: '127.0.0.1', PORT: '4321' },
    },
    {
      // Servidor aparte para tests/e2e/caida.spec.ts: tirar la API es global al proceso y rompería los demás tests.
      // Va después del primero, que es el que construye dist/.
      command: 'npm run start',
      url: URL_CAIDA,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        PANDASCORE_MOCK: '1',
        PANDASCORE_MOCK_CAIDA: SENAL_CAIDA,
        CACHE_TTL_MS: '0',
        HOST: '127.0.0.1',
        PORT: '4322',
      },
    },
  ],
});
