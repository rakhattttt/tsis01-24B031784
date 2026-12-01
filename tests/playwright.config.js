// @ts-check
const { defineConfig } = require('@playwright/test');

/*
 * Local run (default): python3 serves ../src on http://localhost:8080.
 * Deployed run: BASE_URL=https://example.com npx playwright test
 */
const BASE_URL = process.env.BASE_URL;

module.exports = defineConfig({
  testDir: './specs',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 5_000 },
  reporter: [
    ['list'],
    ['json', { outputFile: 'results/results.json' }],
  ],
  use: {
    baseURL: BASE_URL || 'http://localhost:8080',
    browserName: 'chromium',
    // English browser so that the site starts in its default language (en).
    locale: 'en-US',
    screenshot: 'only-on-failure',
    trace: 'off',
    video: 'off',
  },
  projects: [
    {
      name: 'desktop',
      use: { viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'mobile',
      use: {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: BASE_URL
    ? undefined
    : {
        command: 'python3 -m http.server 8080 -d ../src',
        url: 'http://localhost:8080/index.html',
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
        // python's http.server logs every request to stderr; keep the report readable.
        stdout: 'ignore',
        stderr: 'ignore',
      },
});
