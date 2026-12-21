import { defineConfig } from '@playwright/test';

const baseURL = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 3,
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'audit-results/results.json' }]],
  use: {
    baseURL, viewport: { width: 1366, height: 900 },
    contextOptions: { reducedMotion: 'reduce' },
    screenshot: 'only-on-failure',
    actionTimeout: 12_000,
  },
  projects: (['chromium', 'firefox', 'webkit'] as const).map(browserName => ({
    name: browserName, use: { browserName },
  })),
  webServer: process.env.PORTFOLIO_URL ? undefined : {
    command: 'npm run preview', url: baseURL, reuseExistingServer: !process.env.CI,
  },
});
