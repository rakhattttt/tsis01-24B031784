// @ts-check
const { defineConfig } = require('@playwright/test');

/*
 * Local run (default): python3 serves ../src on http://localhost:8080.
 * Deployed run: BASE_URL=https://example.com npx playwright test
 */
const BASE_URL = process.env.BASE_URL;
const path = require('path');
// Some networks (for example a corporate or cloud proxy) only allow traffic through HTTPS_PROXY.
// The browser follows the system settings, but Playwright's API requests need it set explicitly.
const PROXY = BASE_URL && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;

module.exports = defineConfig({
  testDir: './specs',
  globalSetup: require.resolve('./global-setup.js'),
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
    proxy: PROXY,
    // Hosted runs start with the host's anti-bot cookie (see global-setup.js).
    storageState: BASE_URL ? path.join(__dirname, 'results', 'host-state.json') : undefined,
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
        command: 'python3 serve.py 8080',
        url: 'http://localhost:8080/index.html',
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
        // python's http.server logs every request to stderr; keep the report readable.
        stdout: 'ignore',
        stderr: 'ignore',
      },
});
