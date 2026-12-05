import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './scripts/e2e',
  testMatch: 'cross-app-smoke.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]
    : 'list',
  use: {
    baseURL: process.env.APP_BASE_URL || 'http://127.0.0.1:5401',
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
