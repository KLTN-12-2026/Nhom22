import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.E2E_BASE_URL || 'http://localhost:3100';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60000,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { baseURL, channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' }, testIgnore: /real\.spec|core-flows/ },
  ],
  webServer: process.env.E2E_BASE_URL ? undefined : { command: 'npx next start -p 3100', url: baseURL, reuseExistingServer: !process.env.CI, timeout: 60000 },
});
