// @ts-check
const { test, expect } = require('@playwright/test');

const ALL_PAGES = ['index.html', 'education.html', 'activities.html', 'contact.html', '404.html'];

test('T-11 links: every internal href and src on the 5 pages returns 200; no http:// URL in any attribute', async ({ page }) => {
  const checked = new Map();

  for (const path of ALL_PAGES) {
    await test.step(path, async () => {
      const response = await page.goto(`/${path}`);
      expect(response && response.status(), `${path} status`).toBe(200);

      // Every attribute of every element (after i18n.js rewrote the links).
      const insecure = await page.evaluate(() => {
        const bad = [];
        document.querySelectorAll('*').forEach((el) => {
          for (const attr of Array.from(el.attributes)) {
            if (attr.name.startsWith('xmlns')) continue; // XML namespace names are not fetched
            if (/http:\/\//i.test(attr.value)) bad.push(`<${el.tagName.toLowerCase()} ${attr.name}="${attr.value}">`);
          }
        });
        return bad;
      });
      expect(insecure, `${path}: attributes containing http://`).toEqual([]);

      // Same check on the raw HTML source (covers elements JS might change).
      const source = response ? await response.text() : '';
      expect(source.match(/\b(?:href|src|content|action)\s*=\s*["']?http:\/\/[^"'\s>]*/gi) || [], `${path}: http:// in source`).toEqual([]);

      const urls = await page.evaluate(() => {
        const out = [];
        document.querySelectorAll('[href], [src]').forEach((el) => {
          for (const name of ['href', 'src']) {
            const value = el.getAttribute(name);
            if (value === null) continue;
            try {
              const u = new URL(value, document.baseURI);
              if (u.origin !== location.origin) continue; // external, mailto:, tel:, data:
              u.hash = '';
              out.push(u.toString());
            } catch (e) {
              out.push(`INVALID:${value}`);
            }
          }
        });
        return out;
      });

      for (const url of urls) {
        expect(url.startsWith('INVALID:'), `${path}: unparsable URL ${url}`).toBe(false);
        if (checked.has(url)) continue;
        const res = await page.request.get(url);
        checked.set(url, res.status());
      }
      const broken = urls.filter((u) => checked.get(u) !== 200).map((u) => `${u} -> ${checked.get(u)}`);
      expect(broken, `${path}: internal links/resources not returning 200`).toEqual([]);
    });
  }

  test.info().annotations.push({ type: 'checked-urls', description: `${checked.size} unique internal URLs` });
  expect(checked.size).toBeGreaterThan(5);
});

test('T-14 console: no console errors and no failed requests on every page', async ({ page }) => {
  const problems = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`console error on ${page.url()}: ${msg.text()}`);
  });
  page.on('pageerror', (err) => problems.push(`uncaught exception on ${page.url()}: ${err.message}`));
  page.on('requestfailed', (req) => problems.push(`request failed: ${req.url()} (${req.failure() && req.failure().errorText})`));
  page.on('response', (res) => {
    if (res.status() >= 400) problems.push(`HTTP ${res.status()}: ${res.url()}`);
  });

  for (const path of ALL_PAGES) {
    await test.step(path, async () => {
      await page.goto(`/${path}`, { waitUntil: 'load' });
      await page.waitForLoadState('networkidle');
      // Exercise the page scripts: switch through all languages and toggle the menu if shown.
      for (const lang of ['kk', 'ru', 'en']) {
        await page.getByTestId(`lang-${lang}`).click();
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
      }
      const menu = page.getByTestId('menu');
      if (await menu.isVisible()) {
        await menu.click();
        await menu.click();
      }
      await page.waitForLoadState('networkidle');
    });
  }

  expect(problems).toEqual([]);
});
