import { defineConfig, devices } from '@playwright/test';

const url = 'http://127.0.0.1:4321';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: url },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npm run start',
    url,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // PANDASCORE_MOCK=1: la app sirve tests/fixtures/ en vez de llamar a PandaScore
    env: { PANDASCORE_MOCK: '1', HOST: '127.0.0.1', PORT: '4321' },
  },
});
