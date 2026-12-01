---
id: 3
date: 2026-12-01
tool: Claude Code (claude.ai cloud session), general-purpose sub-agent
model: Claude Opus 5.5 (claude-opus-5-5)
stage: testing
---
## Prompt summary

Asked the agent to write a Playwright test suite with one test per ID T-01 to T-15 (mapped to AC-01 to AC-10 plus links, meta, sections, console and security headers), run it locally and report defects without changing the site.

## Exact prompt

````text
Write the automated test suite for my static personal website. Repository: /home/user/w/tsis01-24B031784 (site in src/, no build step). Read AGENTS.md, docs/requirements.csv (AC-01..AC-10) and the files in src/ first.

Create only these files (do not edit src/ or docs/, do not run git):
- tests/package.json: devDependency "@playwright/test" pinned to exactly "1.63.0" (that version's Chromium is preinstalled; do NOT run "playwright install"). Script "test": "playwright test".
- tests/playwright.config.js: testDir "./specs", projects "desktop" (1280x800) and "mobile" (375x812, isMobile, hasTouch). baseURL = process.env.BASE_URL or http://localhost:8080. When BASE_URL is not set, use webServer to run "python3 -m http.server 8080 -d ../src". reporter list + json to results/results.json. Screenshots only on failure.
- tests/specs/*.spec.js with one test() per test ID below. Put the ID at the start of each test title, e.g. "T-01 AC-01 ...". Use the grader markers (data-testid, data-section) and roles/labels, not CSS classes.

Test IDs to implement:
T-01 AC-01 RU switch on home: all [data-i18n] text changes to Cyrillic, <html lang>=ru, title changes
T-02 AC-02 KK switch on every main page (index, education, activities, contact): lang-kk/ru/en buttons exist, html lang=kk, title and nav in Kazakh (contains a Kazakh-specific letter)
T-03 AC-03 education page: data-section education contains "KBTU" and "Information Systems" and "Shymkent"; data-section subjects has at least 4 items
T-04 AC-04 activities page: data-section activities and projects exist and are not empty; every external <a> is https:// and has rel containing noopener
T-05 AC-05 contact form: empty submit shows 3 errors, aria-invalid=true; switch to RU and the error text becomes Russian
T-06 AC-06 contact form valid data: the generated mailto link starts with "mailto:r_zhenigsbek@kbtu.kz?" and contains the encoded message; no phone number pattern (+7 or 8 7xx) anywhere on any page
T-07 AC-07 (mobile project only) menu button opens nav, aria-expanded=true, document.scrollWidth <= 375 on every page in all 3 languages
T-08 AC-08 choose KK on home, click Education link, page is kk; reload, still kk
T-09 AC-09 keyboard: first Tab focuses the skip link; Enter moves focus to main; language buttons reachable with Tab and activate with Enter
T-10 AC-10 /no-such-page.html?lang=ru returns the 404 page in Russian with a link to Home (skip with a clear reason when BASE_URL is not set, because python http.server does not use .htaccess)
T-11 links: crawl all 5 pages, every internal href and src returns 200; no http:// URL in any attribute
T-12 meta: every page has meta charset utf-8, viewport meta, non-empty title, every <img> has non-empty alt, exactly one h1
T-13 data-section: all 8 values (intro, education, subjects, activities, projects, plans, contact, privacy) exist across the pages
T-14 console: no console errors and no failed requests on every page
T-15 security headers (only when BASE_URL starts with https://): the HTML response has content-security-policy and x-content-type-options; http:// version redirects to https://

Then install and run the suite locally (cd tests && npm install && npx playwright test) and report the exact summary line and any failures with your analysis. Do not change the site to make tests pass; report the defects instead.
````

## Complete response

````markdown
The new test suite passes on the current site with no failures, so I have no site defects to report. I ran `cd tests && npm install && npx playwright test`, and the summary line was:

```
  5 skipped
  25 passed (20.1s)
```

The 5 skips are expected:
- **T-07 on desktop:** it runs only in the mobile project.
- **T-10, both projects:** python's http.server ignores `.htaccess`, so there is no custom 404 locally.
- **T-15, both projects:** it needs `BASE_URL=https://...`.

`submission.json` has no site URL yet (`"site_url": "https://"`), so T-10 and T-15 have never run against the real host. To run them: `BASE_URL=https://<site> npx playwright test`.

**Checking that the tests can fail:** I served a deliberately broken copy of the site from the scratchpad (src/ was not touched).
- These broke and were caught: an English string left in the Russian translations (T-01), the form script disabled (T-05, T-06), a planted `+7 701 …` phone number (T-06), and an `http://` link (T-11).
- T-10 fails as it should when pointed at a plain server with no custom 404 page.
- Removing "Shymkent" from the HTML did not fail T-03. i18n.js puts the text back from translations.js, so the visible page was still correct.

**Bug in my own test, fixed:** T-02 first failed on education.html. The Kazakh choice from the previous page was remembered, so its "English" title was really Kazakh. The test now presses EN first on each page.

**Decisions and observations:**
1. **T-02 Kazakh-letter rule:** applied literally to each title, it would fail. The Kazakh titles for home ("Rakhat Zhenisbek — жеке сайт"), contact ("Байланыс — …") and 404 contain no Kazakh-only letter, but they are correct Kazakh. So the test requires the Kazakh title to be Cyrillic and to differ from both the EN and RU titles. The Kazakh-only letter check applies to the navigation, and to title plus navigation together. Every nav link must also be Cyrillic, and so must the translated headings. If you want the strict per-title rule, it will fail on those 3 pages.
2. **T-04 link check is empty:** activities.html has no external links, so that part passes without checking anything. The projects have no links (one note says the code is not published). The only external link on the site is LinkedIn on contact.html, which is https with `rel="noopener noreferrer"`.
3. **AGENTS.md and docs mismatches** (not edited):
   - AGENTS.md says the Playwright checks use 3 browsers, but this config is Chromium only, with 2 projects.
   - `docs/tests.csv` contains only its header row.
4. **InfinityFree hosting:** it can show a JavaScript bot check to non-browser clients. T-15 therefore loads the page in the browser first, then reads headers through `page.request`, which shares the browser's cookies.
5. **A few checks beyond your list:**
   - T-01 also checks translated attributes (meta description, alt text, aria-labels).
   - T-08 also checks a later visit without `?lang=`, which relies on localStorage.
   - T-09 checks that a focus outline is visible.
   - T-13 checks that each section appears exactly once.
   - T-14 also catches uncaught exceptions and HTTP errors (status 400 or above). It switches through all three languages on each page.
6. **Port 8081:** a python server I did not start (PID 2560) was already serving src/ there. I left it running and used ports 8080 and 8093.

`npm install` and the test run also created `tests/package-lock.json`, `tests/node_modules/`, `tests/results/` and `tests/test-results/`. I did not add a `.gitignore`, since you limited the files I could create.

Files are in /home/user/w/tsis01-24B031784/tests:
- package.json (`@playwright/test` pinned to 1.63.0)
- playwright.config.js
- specs/i18n.spec.js (T-01, T-02, T-08, T-10)
- specs/content.spec.js (T-03, T-04, T-13)
- specs/contact.spec.js (T-05, T-06)
- specs/mobile.spec.js (T-07)
- specs/a11y.spec.js (T-09, T-12)
- specs/links.spec.js (T-11, T-14)
- specs/security.spec.js (T-15)
- results/results.json (JSON report: 25 passed, 5 skipped, 0 unexpected, 0 flaky)
````

## Output used

- `tests/` (package.json pinned to @playwright/test 1.63.0, playwright.config.js with desktop and mobile projects, 7 spec files). Commit `9deb26e`.
- The run result: 25 passed, 5 skipped (saved as `docs/evidence/tests/run1_local_results.json`).
- Its mutation check (it broke copies of the site to prove that tests can fail).

## Problems found

- The agent found by itself that removing "Shymkent" from the HTML did **not** fail T-03, because i18n.js re-fills the text from the dictionary. This became the debugging task of exchange 4.
- T-04's external-link check checks nothing on activities.html (there are no external links there); the only external link (LinkedIn) is on the contact page.
- AGENTS.md said "3 browsers" but only Chromium is available here (Firefox/WebKit downloads are blocked in my environment).
- T-02's strict "Kazakh-only letter in every title" rule would fail on correct Kazakh titles such as "Байланыс"; the agent loosened it to nav text, which I accepted.

## Changes made

- Fixed AGENTS.md (Chromium, desktop and mobile projects).
- Added `.gitignore` for node_modules and test output.
- Filled `docs/tests.csv` from the real results.
- Cross-browser checks (Firefox, Safari, phone) moved to manual testing, see `docs/04_testing.md`.

## Verification sources

- `tests/results/results.json` of the run (25 passed, 5 skipped, 0 unexpected, 0 flaky).
- Commit `9deb26e`.
- My own re-run of the suite after every later change (see `docs/04_testing.md`).
