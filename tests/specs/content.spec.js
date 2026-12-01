// @ts-check
const { test, expect } = require('@playwright/test');

const ALL_PAGES = ['index.html', 'education.html', 'activities.html', 'contact.html', '404.html'];
const SECTIONS = ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy'];

async function openNavIfCollapsed(page) {
  const menu = page.getByTestId('menu');
  if ((await menu.isVisible()) && (await menu.getAttribute('aria-expanded')) !== 'true') {
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
  }
}

test('T-03 AC-03 education page shows KBTU, Information Systems, Shymkent and at least 4 subjects', async ({ page }) => {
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
