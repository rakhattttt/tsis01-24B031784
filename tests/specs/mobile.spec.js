// @ts-check
const { test, expect } = require('@playwright/test');

const ALL_PAGES = ['index.html', 'education.html', 'activities.html', 'contact.html', '404.html'];
const LANGS = ['kk', 'ru', 'en'];

async function pageWidth(page) {
  return page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth));
}

test('T-07 AC-07 mobile menu opens with aria-expanded=true and no page scrolls sideways at 375 px (all pages, 3 languages)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'AC-07 is about the 375 px mobile layout; runs only in the "mobile" project.');

  for (const path of ALL_PAGES) {
    for (const lang of LANGS) {
      await test.step(`${path}?lang=${lang}`, async () => {
        await page.goto(`/${path}?lang=${lang}`);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);

        const menu = page.getByTestId('menu');
        await expect(menu, 'menu button is visible at 375 px').toBeVisible();
        await expect(menu).toHaveAttribute('aria-expanded', 'false');

        const navId = await menu.getAttribute('aria-controls');
        expect(navId, 'menu button has aria-controls').toBeTruthy();
        const nav = page.locator(`[id="${navId}"]`);
        await expect(nav, 'navigation is collapsed before tapping the menu').toBeHidden();
        expect(await pageWidth(page), `${path} (${lang}) scrollWidth, menu closed`).toBeLessThanOrEqual(375);

        await menu.tap();
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
        await expect(nav).toBeVisible();
        const links = nav.getByRole('link');
        expect(await links.count()).toBeGreaterThanOrEqual(4);
        for (const link of await links.all()) await expect(link).toBeVisible();
        expect(await pageWidth(page), `${path} (${lang}) scrollWidth, menu open`).toBeLessThanOrEqual(375);

        // Scrolling to the bottom must not reveal anything wider than the viewport either.
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        expect(await pageWidth(page), `${path} (${lang}) scrollWidth after scrolling`).toBeLessThanOrEqual(375);

        await menu.tap();
        await expect(menu).toHaveAttribute('aria-expanded', 'false');
      });
    }
  }
});
