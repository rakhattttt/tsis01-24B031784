// @ts-check
const { test, expect } = require('@playwright/test');
const vm = require('vm');

const ALL_PAGES = ['index.html', 'education.html', 'activities.html', 'contact.html', '404.html'];
const SECTIONS = ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy'];

async function openNavIfCollapsed(page) {
  const menu = page.getByTestId('menu');
  if ((await menu.isVisible()) && (await menu.getAttribute('aria-expanded')) !== 'true') {
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
  }
}

/**
 * AC-03 check, shared by the JavaScript-on and JavaScript-off runs of T-03.
 * With JavaScript on, i18n.js overwrites every [data-i18n] element with TRANSLATIONS[lang][key],
 * so that run only proves the dictionary is right. The JavaScript-off run checks the English
 * text written in the HTML itself, which is what visitors without JavaScript (and crawlers) get.
 */
async function checkEducationPage(page) {
  // AC-03: start on Home and choose Education in the navigation.
  await page.goto('/index.html');
  await openNavIfCollapsed(page);
  await page.getByRole('navigation').getByRole('link', { name: 'Education', exact: true }).click();
  await expect(page).toHaveURL(/\/education\.html/);

  const education = page.locator('[data-section="education"]');
  await expect(education).toHaveCount(1);
  await expect(education).toBeVisible();
  await expect(education).toContainText('KBTU');
  await expect(education).toContainText('Information Systems');
  await expect(education).toContainText('Shymkent');

  const subjects = page.locator('[data-section="subjects"]');
  await expect(subjects).toHaveCount(1);
  const items = subjects.getByRole('listitem');
  expect(await items.count(), 'completed subjects listed').toBeGreaterThanOrEqual(4);
  for (const text of await items.allInnerTexts()) {
    expect(text.trim().length, `subject item "${text.trim()}" has a name and description`).toBeGreaterThan(10);
  }
}

test('T-03 AC-03 education page shows KBTU, Information Systems, Shymkent and at least 4 subjects', async ({ page }) => {
  await checkEducationPage(page);
});

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('T-03 AC-03 education page shows KBTU, Information Systems, Shymkent and at least 4 subjects (no JavaScript)', async ({ page }) => {
    await checkEducationPage(page);
  });

  test('T-16 HTML fallback text equals the en dictionary', async ({ page }) => {
    // Load TRANSLATIONS from the served translations.js (works for local and BASE_URL runs).
    // page.request shares the page's cookies (needed on the free host, see global-setup.js).
    const response = await page.request.get('/js/translations.js');
    expect(response.ok(), 'GET /js/translations.js').toBeTruthy();
    const sandbox = { window: {} };
    vm.runInNewContext(await response.text(), sandbox, { filename: 'translations.js' });
    const en = sandbox.window.TRANSLATIONS && sandbox.window.TRANSLATIONS.en;
    expect(en, 'TRANSLATIONS.en is defined').toBeTruthy();

    // HTML whitespace collapses when rendered; a no-break space (U+00A0) is kept on purpose.
    const norm = (s) => String(s).replace(/[ \t\n\r\f]+/g, ' ').trim();

    const mismatches = [];
    let checked = 0;
    for (const path of ALL_PAGES) {
      await page.goto(`/${path}`);
      const items = await page.locator('[data-i18n]').evaluateAll((els) =>
        els.map((e) => ({ key: e.getAttribute('data-i18n') || '', text: e.textContent || '' }))
      );
      for (const { key, text } of items) {
        checked++;
        const hasKey = Object.prototype.hasOwnProperty.call(en, key);
        const dict = hasKey ? norm(en[key]) : '(key missing in TRANSLATIONS.en)';
        if (!hasKey || norm(text) !== dict) mismatches.push({ file: path, key, html: norm(text), dictionary: dict });
      }
    }
    test.info().annotations.push({ type: 'data-i18n checked', description: `${checked} element(s) on ${ALL_PAGES.length} pages` });
    expect(checked, 'pages contain [data-i18n] elements').toBeGreaterThan(0);
    expect(mismatches, 'raw HTML text of [data-i18n] elements that differs from TRANSLATIONS.en').toEqual([]);
  });
});

test('T-04 AC-04 activities page: activities and projects are not empty; external links are https with rel=noopener', async ({ page }) => {
  await page.goto('/activities.html');

  for (const name of ['activities', 'projects']) {
    const section = page.locator(`[data-section="${name}"]`);
    await expect(section, `data-section=${name}`).toHaveCount(1);
    await expect(section).toBeVisible();
    const text = (await section.innerText()).trim();
    expect(text.length, `data-section=${name} has text`).toBeGreaterThan(40);
    expect(await section.getByRole('heading').count(), `data-section=${name} has headings`).toBeGreaterThan(0);
    expect(await section.getByRole('listitem').count(), `data-section=${name} has list items`).toBeGreaterThan(0);
  }

  const external = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href]'))
      .map((a) => ({ href: a.getAttribute('href') || '', resolved: /** @type {HTMLAnchorElement} */ (a).href, rel: a.getAttribute('rel') || '' }))
      .filter((l) => {
        try {
          const u = new URL(l.resolved);
          return (u.protocol === 'http:' || u.protocol === 'https:') && u.origin !== location.origin;
        } catch (e) {
          return false;
        }
      })
  );
  test.info().annotations.push({ type: 'external-links', description: `${external.length} external link(s) on activities.html` });
  // Review finding F-02: the check must not pass on an empty list.
  expect(external.length, 'activities.html links to at least one project over HTTPS').toBeGreaterThanOrEqual(1);
  for (const link of external) {
    expect(link.href, 'external link uses https://').toMatch(/^https:\/\//);
    expect(link.rel.split(/\s+/), `rel of ${link.href}`).toContain('noopener');
  }
});

test('T-13 data-section: all 8 values exist across the pages', async ({ page }) => {
  const found = new Map();
  for (const path of ALL_PAGES) {
    await page.goto(`/${path}`);
    const values = await page.locator('[data-section]').evaluateAll((els) => els.map((e) => e.getAttribute('data-section')));
    for (const v of values) found.set(v, [...(found.get(v) || []), path]);
  }
  const missing = SECTIONS.filter((s) => !found.has(s));
  expect(missing, 'missing data-section values').toEqual([]);
  for (const s of SECTIONS) {
    expect(found.get(s), `data-section=${s} appears exactly once on the site`).toHaveLength(1);
  }
});
