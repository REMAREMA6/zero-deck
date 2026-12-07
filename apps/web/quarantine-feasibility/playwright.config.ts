import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'platform.spec.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['json', { outputFile: 'quarantine-feasibility-results/report.json' }]],
  outputDir: 'quarantine-feasibility-results/test-output',
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'chrome', use: { browserName: 'chromium', launchOptions: { channel: 'chrome' } } },
    { name: 'edge', use: { browserName: 'chromium', launchOptions: { channel: 'msedge' } } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'node quarantine-feasibility/server.mjs',
    url: 'http://127.0.0.1:4177',
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
});
