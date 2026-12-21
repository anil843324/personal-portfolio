import { defineConfig } from '@playwright/test';

// Actions builds the checked-out revision before Playwright starts.
const inActions = process.env.GITHUB_ACTIONS === 'true';
const externalURL = inActions ? undefined : process.env.PORTFOLIO_URL;
const baseURL = externalURL || 'http://127.0.0.1:4173/';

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
  webServer: externalURL ? undefined : {
    command: inActions ? 'node tools/preview.mjs' : 'npm run preview',
    url: baseURL,
    reuseExistingServer: !inActions && !process.env.CI,
  },
});
