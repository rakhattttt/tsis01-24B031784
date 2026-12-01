// @ts-check
const { test, expect } = require('@playwright/test');

const MAIN_PAGES = ['index.html', 'education.html', 'activities.html', 'contact.html'];
const CYRILLIC = /[Ѐ-ӿ]/;
// Letters that exist in Kazakh but not in Russian.
const KAZAKH_LETTER = /[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/;

/** Opens the collapsed mobile menu so that navigation links can be clicked. */
async function openNavIfCollapsed(page) {
  const menu = page.getByTestId('menu');
  if ((await menu.isVisible()) && (await menu.getAttribute('aria-expanded')) !== 'true') {
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
  }
}

/** Text of every [data-i18n] element and every translated attribute. */
async function translatedStrings(page) {
  return page.evaluate(() => {
    const out = [];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      out.push({ key: el.getAttribute('data-i18n'), text: (el.textContent || '').trim() });
    });
    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      (el.getAttribute('data-i18n-attr') || '').split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => (s || '').trim());
        if (attr && key) out.push({ key: `${key} (@${attr})`, text: (el.getAttribute(attr) || '').trim() });
      });
    });
    return out;
  });
}

test('T-01 AC-01 RU switch on home translates all [data-i18n] text to Cyrillic, sets <html lang>=ru and changes the title', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const enTitle = await page.title();
  const before = await translatedStrings(page);
  expect(before.length, 'home page has [data-i18n] elements').toBeGreaterThan(10);

  await page.getByTestId('lang-ru').click();

  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByTestId('lang-ru')).toHaveAttribute('aria-pressed', 'true');

  const after = await translatedStrings(page);
  const notCyrillic = after.filter((s) => !CYRILLIC.test(s.text));
  expect(notCyrillic, 'every [data-i18n] text and translated attribute is Russian (Cyrillic)').toEqual([]);

  const unchanged = after.filter((s, i) => before[i] && before[i].text === s.text);
  expect(unchanged, 'no translated string kept its English value').toEqual([]);

  const ruTitle = await page.title();
  expect(ruTitle).not.toBe(enTitle);
  expect(ruTitle).toMatch(CYRILLIC);
});

test('T-02 AC-02 KK switch on every main page: language buttons exist, <html lang>=kk, title and navigation are Kazakh', async ({ page }) => {
  for (const path of MAIN_PAGES) {
    await test.step(path, async () => {
      await page.goto(`/${path}`);
      for (const lang of ['kk', 'ru', 'en']) {
        await expect(page.getByTestId(`lang-${lang}`), `${path}: lang-${lang} button`).toHaveCount(1);
      }
      // The previous step stored kk in localStorage, so select EN explicitly first.
      await page.getByTestId('lang-en').click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      const enTitle = await page.title();

      await page.getByTestId('lang-ru').click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
      const ruTitle = await page.title();

      await page.getByTestId('lang-kk').click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
      await expect(page.getByTestId('lang-kk')).toHaveAttribute('aria-pressed', 'true');

      const kkTitle = await page.title();
      expect(kkTitle, `${path}: title is Cyrillic`).toMatch(CYRILLIC);
      expect(kkTitle, `${path}: title differs from English`).not.toBe(enTitle);
      expect(kkTitle, `${path}: title differs from Russian`).not.toBe(ruTitle);

      // The <nav> may be collapsed on mobile, so read textContent rather than visible text.
      const nav = page.locator('header nav');
      const navLinks = await nav.getByRole('link', { includeHidden: true }).allTextContents();
      expect(navLinks.length, `${path}: navigation links`).toBeGreaterThanOrEqual(4);
      for (const text of navLinks) expect(text, `${path}: nav link is Cyrillic`).toMatch(CYRILLIC);
      expect(navLinks.join(' '), `${path}: nav contains a Kazakh-specific letter`).toMatch(KAZAKH_LETTER);
      expect(`${kkTitle} ${navLinks.join(' ')}`, `${path}: title + nav contain a Kazakh-specific letter`).toMatch(KAZAKH_LETTER);

      // Headings and buttons (AC-02) are Kazakh too; a heading that is only the owner's name is allowed.
      const headings = await page.locator('main :is(h1,h2,h3)[data-i18n]').allTextContents();
      for (const text of headings) expect(text, `${path}: heading "${text}"`).toMatch(CYRILLIC);
    });
  }
});

test('T-08 AC-08 KK chosen on home is kept after clicking Education and after reload', async ({ page }) => {
  await page.goto('/index.html');
  await page.getByTestId('lang-kk').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');

  await openNavIfCollapsed(page);
  // The link's accessible name is now Kazakh ("Білім"), so find it by its target instead.
  await page.getByRole('navigation').locator('a[href*="education.html"]').click();

  await expect(page).toHaveURL(/\/education\.html/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
  await expect(page.getByTestId('lang-kk')).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');

  // Next visit without ?lang= in the address (localStorage only).
  await page.goto('/education.html');
  await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
  await expect(page).toHaveTitle(CYRILLIC);
});

test('T-10 AC-10 unknown URL returns the 404 page in Russian with a link to Home', async ({ page }) => {
  test.skip(
    !process.env.BASE_URL,
    'Needs the deployed Apache host (set BASE_URL): python3 -m http.server ignores .htaccess, so ErrorDocument 404 /404.html is not applied locally.'
  );

  const response = await page.goto('/no-such-page.html?lang=ru');
  expect(response, 'navigation response').not.toBeNull();
  expect(response && response.status(), 'HTTP status of an unknown URL').toBe(404);

  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(CYRILLIC);
  await expect(page).toHaveTitle(CYRILLIC);

  const home = page.getByRole('main').getByRole('link').filter({ hasText: CYRILLIC }).first();
  await expect(home).toBeVisible();
  const href = await home.getAttribute('href');
  expect(new URL(href || '', page.url()).pathname).toMatch(/^\/(index\.html)?$/);

  await home.click();
  await expect(page).toHaveURL(/\/(index\.html)?(\?|$)/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});
