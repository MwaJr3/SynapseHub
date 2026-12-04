import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://127.0.0.1:5309',
    trace: 'on-first-retry',
    ...devices['Desktop Chrome'],
  },
  webServer: process.env.E2E_EXTERNAL_SERVER ? undefined : {
    command: 'npm run dev -- --host 0.0.0.0 --port 5309',
    url: 'http://127.0.0.1:5309',
    reuseExistingServer: !process.env.CI,
  },
});
