// @ts-check
const { test, expect } = require('@playwright/test');

const ALL_PAGES = ['index.html', 'education.html', 'activities.html', 'contact.html', '404.html'];
const CYRILLIC = /[Ѐ-ӿ]/;
// +7 701 123 45 67, +7(701)..., 8 701 ..., 87011234567
const PHONE_PATTERNS = [/\+\s*7[\s\-().]*\d{3}/, /(?<![\d.,])8[\s\-().]*7\d{2}[\s\-().]*\d{3}[\s\-().]*\d{2}/];

/** Returns {field, invalid, errorText} for every input/textarea in the contact form. */
async function fieldErrors(page) {
  // The form's accessible name is translated, so locate it by tag here.
  return page.locator('main form').evaluate((form) =>
    Array.from(form.querySelectorAll('input, textarea')).map((input) => {
      const ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      const errorEl = ids.map((id) => document.getElementById(id)).find((el) => el && /error/i.test(el.id));
      return {
        field: input.getAttribute('name'),
        invalid: input.getAttribute('aria-invalid'),
        errorText: errorEl ? (errorEl.textContent || '').trim() : '',
      };
    })
  );
}

test('T-05 AC-05 empty contact form shows 3 errors with aria-invalid=true; RU switch translates the errors', async ({ page }) => {
  const navigations = [];
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) navigations.push(f.url()); });

  await page.goto('/contact.html');
  const form = page.getByRole('form', { name: 'Send a message' });
  await expect(form).toBeVisible();
  navigations.length = 0;

  await form.getByRole('button', { name: /send/i }).click();

  for (const label of ['Your name', 'Your e-mail', 'Message']) {
    await expect(form.getByLabel(label, { exact: true }), `${label} aria-invalid`).toHaveAttribute('aria-invalid', 'true');
  }
  const en = await fieldErrors(page);
  expect(en.filter((f) => f.errorText !== ''), 'three field errors are shown').toHaveLength(3);
  expect(en.every((f) => f.invalid === 'true')).toBe(true);
  // Errors are inside the form, next to their fields, and visible.
  await expect(form.getByText(en[0].errorText)).toBeVisible();
  expect(navigations, 'nothing is sent (no navigation / mailto)').toEqual([]);

  await page.getByTestId('lang-ru').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');

  const ru = await fieldErrors(page);
  expect(ru.filter((f) => f.errorText !== '')).toHaveLength(3);
  ru.forEach((f, i) => {
    expect(f.errorText, `${f.field} error is Russian`).toMatch(CYRILLIC);
    expect(f.errorText, `${f.field} error changed from English`).not.toBe(en[i].errorText);
  });
});

test('T-06 AC-06 valid contact form builds the mailto link; no phone number on any page', async ({ page }) => {
  await page.goto('/contact.html');
  const form = page.getByRole('form', { name: 'Send a message' });

  const message = 'Hello Rakhat, this is an automated test message & check #1.';
  await form.getByLabel('Your name', { exact: true }).fill('Test Visitor');
  await form.getByLabel('Your e-mail', { exact: true }).fill('visitor@example.com');
  await form.getByLabel('Message', { exact: true }).fill(message);
  await form.getByRole('button', { name: /send/i }).click();

  for (const label of ['Your name', 'Your e-mail', 'Message']) {
    await expect(form.getByLabel(label, { exact: true })).not.toHaveAttribute('aria-invalid', 'true');
  }

  // contact.js sets location.href to the mailto: URL and also exposes it on the fallback link.
  const fallback = form.getByRole('link', { name: /e-mail app did not open/i });
  await expect(fallback).toBeVisible();
  const href = (await fallback.getAttribute('href')) || '';
  expect(href.startsWith('mailto:r_zhenigsbek@kbtu.kz?'), `mailto link: ${href}`).toBe(true);
  expect(href).toContain('subject=');
  expect(href).toContain('body=');
  expect(href).toContain(encodeURIComponent(message));
  expect(decodeURIComponent(href)).toContain('visitor@example.com');
  await expect(page).toHaveURL(/\/contact\.html/);

  // AC-06 / NFR-04: no phone number anywhere, in the HTML source or the rendered text in any language.
  for (const path of ALL_PAGES) {
    await test.step(path, async () => {
      const response = await page.goto(`/${path}`);
      const source = response ? await response.text() : '';
      expect(await page.locator('a[href^="tel:" i]').count(), `${path}: tel: links`).toBe(0);
      const texts = [source];
      for (const lang of ['en', 'ru', 'kk']) {
        await page.getByTestId(`lang-${lang}`).click();
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        texts.push(await page.locator('body').evaluate((b) => b.textContent || ''));
        texts.push(await page.title());
      }
      for (const text of texts) {
        for (const re of PHONE_PATTERNS) {
          const m = text.match(re);
          expect(m ? m[0] : null, `${path}: phone-number-like text`).toBeNull();
        }
      }
    });
  }
});
