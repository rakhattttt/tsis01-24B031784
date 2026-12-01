// @ts-check
const { test, expect } = require('@playwright/test');

const ALL_PAGES = ['index.html', 'education.html', 'activities.html', 'contact.html', '404.html'];

/** data-testid (or tag) of the focused element. */
async function focused(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return 'body';
    return el.getAttribute('data-testid') || el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '');
  });
}

/** True when the focused element draws a visible focus indicator (outline or box-shadow). */
async function hasFocusIndicator(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return false;
    const s = getComputedStyle(el);
    const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
    return outline || (s.boxShadow && s.boxShadow !== 'none');
  });
}

async function tabTo(page, testId, maxTabs = 40) {
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    if ((await focused(page)) === testId) return true;
  }
  return false;
}

test('T-09 AC-09 keyboard: first Tab focuses the skip link, Enter moves focus to main, language buttons work with Tab + Enter', async ({ page }) => {
  await page.goto('/index.html');

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip, 'first Tab focuses the skip link').toBeFocused();
  await expect(skip, 'skip link becomes visible on focus').toBeInViewport();
  expect(await hasFocusIndicator(page), 'skip link has a visible focus outline').toBe(true);

  await page.keyboard.press('Enter');
  await expect(page.getByRole('main'), 'Enter on the skip link moves focus to <main>').toBeFocused();

  // Language buttons: start again from the top of the page.
  await page.goto('/index.html');
  expect(await tabTo(page, 'lang-kk'), 'lang-kk is reachable with Tab').toBe(true);
  expect(await hasFocusIndicator(page), 'lang-kk has a visible focus outline').toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
  await expect(page.getByTestId('lang-kk')).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByTestId('lang-ru'), 'Tab from KK reaches RU').toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');

  await page.keyboard.press('Tab');
  await expect(page.getByTestId('lang-en'), 'Tab from RU reaches EN').toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('T-12 meta: charset utf-8, viewport, non-empty title, img alt and exactly one h1 on every page', async ({ page }) => {
  for (const path of ALL_PAGES) {
    await test.step(path, async () => {
      await page.goto(`/${path}`);

      const charset = await page.locator('meta[charset]').evaluateAll((els) => els.map((e) => (e.getAttribute('charset') || '').toLowerCase()));
      expect(charset, `${path}: <meta charset>`).toEqual(['utf-8']);

      const viewport = page.locator('meta[name="viewport"]');
      await expect(viewport, `${path}: viewport meta`).toHaveCount(1);
      expect(await viewport.getAttribute('content')).toContain('width=device-width');

      expect((await page.title()).trim(), `${path}: <title>`).not.toBe('');

      const badImages = await page.locator('img').evaluateAll((imgs) =>
        imgs.filter((i) => !(i.getAttribute('alt') || '').trim()).map((i) => i.getAttribute('src'))
      );
      expect(badImages, `${path}: <img> without alt text`).toEqual([]);

      await expect(page.locator('h1'), `${path}: exactly one <h1>`).toHaveCount(1);
    });
  }
});

test('T-17 AC-09 mobile menu: after opening it with the keyboard, the next Tab reaches the first nav link', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'The menu button exists only below 760 px.');
  // Review finding F-01: the nav used to come before the menu button in the DOM,
  // so Tab jumped from the open menu to the footer.
  for (const path of ['index.html', 'education.html', 'activities.html', 'contact.html']) {
    await page.goto(`/${path}`);
    expect(await tabTo(page, 'menu'), `menu button reachable with Tab on ${path}`).toBe(true);
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('menu')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    const first = page.locator('#site-nav a').first();
    await expect(first, `first nav link focused after the menu button on ${path}`).toBeFocused();
  }
});
