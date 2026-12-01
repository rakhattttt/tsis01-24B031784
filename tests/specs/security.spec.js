// @ts-check
const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || '';

test('T-15 security headers: HTML has content-security-policy and x-content-type-options; http:// redirects to https://', async ({ page }) => {
  test.skip(
    !BASE_URL.startsWith('https://'),
    'Needs the deployed HTTPS site (BASE_URL=https://...): headers and the HTTPS redirect come from .htaccess on Apache, which python3 -m http.server does not apply.'
  );

  // Load the page in the browser first so that any host bot-check cookie is set,
  // then read the raw headers with the same context (page.request shares cookies).
  await page.goto('/index.html');
  const url = new URL('/index.html', BASE_URL).toString();
  const res = await page.request.get(url);
  expect(res.status()).toBe(200);
  expect((res.headers()['content-type'] || '').toLowerCase()).toContain('text/html');

  const headers = res.headers();
  const csp = headers['content-security-policy'] || '';
  expect(csp, 'CSP allows only own files').toContain("default-src 'self'");
  expect(csp, 'CSP blocks plugins').toContain("object-src 'none'");
  expect((headers['x-content-type-options'] || '').toLowerCase(), 'X-Content-Type-Options header').toBe('nosniff');

  const httpUrl = url.replace(/^https:\/\//, 'http://');
  const redirect = await page.request.get(httpUrl, { maxRedirects: 0 });
  expect([301, 302, 307, 308], `status of ${httpUrl}`).toContain(redirect.status());
  expect(redirect.headers()['location'] || '', 'redirect target').toMatch(/^https:\/\//);
});
