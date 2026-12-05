// @ts-check
/*
 * Hosted runs only (BASE_URL set). InfinityFree's free plan answers the first request of a
 * new visitor with a small JavaScript check (aes.js) that sets the cookie "__test" and then
 * reloads the page. A real browser passes it automatically, but test contexts start empty and
 * JavaScript-disabled contexts can never pass it. So we pass it once here, like a visitor,
 * and every test context starts from that saved cookie (storageState in playwright.config.js).
 */
const { chromium } = require('@playwright/test');
const path = require('path');

module.exports = async function globalSetup() {
  const base = process.env.BASE_URL;
  if (!base) return;
  const browser = await chromium.launch();
  const context = await browser.newContext({ locale: 'en-US' });
  const page = await context.newPage();
  await page.goto(new URL('/index.html', base).toString());
  await page.waitForFunction(() => document.cookie.includes('__test') || !!document.querySelector('[data-testid="lang-en"]'));
  await page.waitForSelector('[data-testid="lang-en"]', { timeout: 30_000 });
  await context.storageState({ path: path.join(__dirname, 'results', 'host-state.json') });
  await browser.close();
};
