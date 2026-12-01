---
id: 6
date: 2026-12-01
tool: Claude Code (claude.ai cloud session), general-purpose sub-agent
model: Claude Opus 5.5 (claude-opus-5-5)
stage: review
---
## Prompt summary

Asked a read-only agent to review the repository against requirements, security, accessibility and maintainability, with file:line, evidence, severity, a confirmed/possible mark and a concrete fix for each finding (at most 12), and an overall verdict.

## Exact prompt

````text
You are a code reviewer. Review my personal website repository READ-ONLY: /home/user/w/tsis01-24B031784. Do not edit, create or delete any file, do not run git commands that change anything, do not install anything. You may read files, run grep, and run the existing tests (cd tests && npx playwright test) or small throwaway scripts in /tmp.

Context: static three-language (kk/ru/en) personal website for a KBTU Software Engineering assignment, hosted on InfinityFree (Apache, free plan, HTTPS through their shared certificate). Read first: AGENTS.md (scope, conventions, grader markers), docs/requirements.csv (FR, NFR, AC), docs/03_design.md (architecture and decisions). Code: src/*.html, src/css/style.css, src/js/{translations,i18n,main,contact}.js, src/.htaccess, src/img/*.svg. Tests: tests/specs/*.js.

Review the code against four areas:
1. Requirements: is every FR/NFR/AC actually met by the code? Any grader marker at risk (data-testid lang-kk/lang-ru/lang-en/menu, data-section values, html lang, meta charset/viewport/title, alt text, no horizontal scroll at 375 px, https only)?
2. Security: XSS or injection paths (contact form, URL ?lang= parameter, innerHTML), the mailto: construction, CSP and other headers in .htaccess and whether they will work on InfinityFree, secrets or private data in the repository, external links.
3. Accessibility: keyboard, focus, ARIA use, headings, contrast, motion, language attributes of mixed-language text.
4. Maintainability: duplication, dead code, naming, consistency between the three dictionaries, test quality.

Output format: a numbered list of findings, at most 12, most important first. For each: ID (F-01...), area, severity (high/medium/low), file:line, what is wrong, evidence (the exact code or command output that shows it), and a concrete suggested fix. Mark each finding as "confirmed" (you verified it by reading code or running something) or "possible" (needs checking on the real host). Do not report style preferences as defects. End with a 3-line overall verdict.
````

## Complete response

````markdown
## Code review: tsis01-24B031784 (read-only)

I made no edits and ran no git commands that change anything; I used only `git log`. I ran the test suite with `--reporter=line --output=<scratchpad>` so the result files in `tests/` were not overwritten. 29 tests passed and 5 were skipped (T-10 and T-15 in both projects, plus T-07 in the desktop project).

I also ran extra checks in Chromium against a local server that sends the same CSP header as `.htaccess` and returns `404.html` for missing URLs:
- **CSP:** no violations or console errors on any page in any language.
- **Width:** no horizontal scroll at 320, 375 or 1280 px in kk, ru or en.
- **`?lang=` input:** `<img onerror>`, `__proto__` and `"` values are all ignored safely.
- **Dictionaries:** kk, ru and en each have the same 115 keys, and every key is used. No string is missing or left untranslated.
- **Contrast:** every text pair is at least 4.79:1.
- **Secrets:** none in the files or in the git history. There are no phone numbers or `tel:` links.

### Findings

**F-01 · Accessibility · medium · confirmed**
- **Where:** `src/index.html:26` (nav) and `:35` (`.header-tools`); the same structure is in all 5 pages. `src/js/main.js:23-26` (`setOpen`).
- **What is wrong:** At 375 px the `<nav>` comes *before* the menu button in the DOM, but it is shown *below* it. After a keyboard user opens the menu, Tab skips the links that just appeared. This breaks focus order (WCAG 2.4.3), and the menu part of AC-09 only works with Shift+Tab.
- **Evidence:** My Playwright probe on `education.html` at 375 px. Tab order was skip link → brand → KK → RU → EN → menu. Enter gave `aria-expanded=true`. The next Tab focused `A "Privacy"` (footer), then `BODY`. The nav links are at top=64 px, below the button at top=8 px.
- **Fix:** Move `<nav id="site-nav">` after `.header-tools` in all 5 pages. Keep `order:3` on mobile, and at 760 px and up set `.brand{order:0} .site-nav{order:1} .header-tools{order:2}`. Another option is to move focus to the first nav link in `setOpen(true)`.

**F-02 · Requirements + test quality · medium · confirmed**
- **Where:** `src/activities.html:76-95`; `tests/specs/content.spec.js:101-117`.
- **What is wrong:** FR-07 and AC-04 ask for projects with safe HTTPS links, but no project has a link at all. T-04's external-link check loops over an empty list, so it passes without checking anything.
- **Evidence:** `grep -c "https://" src/activities.html` gives `0`. The whole site has one external link (LinkedIn on the contact page), and T-04 does not check that page.
- **Fix:**
  - Add an evidence link to the "Personal website" card: `https://github.com/rakhattttt/tsis01-24B031784` with `target="_blank" rel="noopener noreferrer"` and a `data-i18n` label.
  - In T-04, assert `external.length >= 1`, loop over all pages, and request each URL to check it opens.

**F-03 · Security/privacy (NFR-04) · medium · possible (check on the host)**
- **Where:** `src/contact.html:104`; `src/js/translations.js:107/242/377` (`privacy.tracking`); `docs/03_design.md:66`.
- **What is wrong:** The privacy statement says "The site uses no cookies". InfinityFree's free-plan bot protection (the `aes.js` challenge) sets a `__test` cookie on visitors. Your own `security.spec.js:12` mentions this "host bot-check cookie". So once the site is hosted, the statement is likely false.
- **Fix:**
  1. On the live site, open DevTools → Application → Cookies and see what is set.
  2. If `__test` appears, reword the statement in all three languages, for example: "This site sets no cookies itself; the free host InfinityFree sets one technical security cookie (`__test`) to block bots."
  3. Update `03_design.md` to match.

**F-04 · Security · medium · possible**
- **Where:** `src/.htaccess:4-14` and `:25-32`; `tests/specs/security.spec.js:7`.
- **What is wrong:** None of the headers, the redirect or the 404 setup has been checked on the real host. T-15 and T-10 are skipped in local runs.
  - `Options`, `AddDefaultCharset`, `AddCharset` and `ErrorDocument` are not wrapped in `<IfModule>`. If InfinityFree's `AllowOverride` rejects one of them, every page returns HTTP 500.
  - InfinityFree's bot challenge page is served before Apache, so a client without JavaScript (curl, or a grader script) sees neither your headers nor any `data-testid` markers.
- **Fix:**
  1. After uploading, run `BASE_URL=https://<site> npx playwright test` and save the output as evidence.
  2. In a browser, check the Network tab response headers for `index.html`, a `.js` file and a missing URL.
  3. Add a `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; ...; object-src 'none'; base-uri 'self'; form-action 'self'">` fallback to each page, so the CSP still applies if `mod_headers` is ignored. A meta CSP cannot carry `frame-ancestors`; `X-Frame-Options` covers that.
  4. Write the bot challenge into `06_deployment.md` under "Hosting limitations".

**F-05 · Requirements (FR-09, AC-06) · medium · possible**
- **Where:** `src/contact.html:59` (`data-recipient="r_zhenigsbek@kbtu.kz"`) and `:93`; `tests/specs/contact.spec.js:75`.
- **What is wrong:** The recipient address is spelled `zheni**g**sbek`, but the name everywhere else is "Zhenisbek". If this is a typo, every message from the form is lost, and the test cannot catch it because it hard-codes the same string.
- **Fix:** Send a real test message through the form and confirm it arrives. Fix the address in all three places if it is wrong.

**F-06 · Maintainability / test quality · medium · confirmed**
- **Where:** `docs/tests.csv`; `tests/specs/i18n.spec.js:122`; `security.spec.js:7, 21`; `playwright.config.js:44`.
- **What is wrong:**
  - AGENTS.md says "every AC is tested in docs/tests.csv", but that file has only its header row (`wc -l` gives `1`).
  - Local runs serve the site with `python3 -m http.server`, which sends no CSP and has no 404 page. So nothing in the suite checks that the CSP does not break the site, and AC-10 is never tested locally.
  - T-15 checks only that a CSP header exists (`toBeTruthy()`), not what it contains.
  - T-01's "all visible text" check only covers `[data-i18n]` elements.
- **Fix:**
  - Fill `tests.csv` with T-01 to T-16, mapped to AC-01 to AC-10.
  - Replace `webServer` with a ~20-line Python server that sends the `.htaccess` CSP and serves `404.html` for missing URLs (the setup I used), so T-10 and the CSP checks run locally.
  - Assert that the CSP contains `default-src 'self'` and `object-src 'none'`.
  - Add a tree-walker check for visible text nodes that are not covered by `data-i18n`, with an allowlist for the name, the tags and the e-mail address.

**F-07 · Performance (NFR-06) / accessibility · low · possible**
- **Where:** `src/js/main.js:9` (`classList.add('js')` inside a deferred script); `src/css/style.css:281` (`.js .site-nav{display:none}`) and `:1157` (`.js .reveal{opacity:0}`).
- **What is wrong:** On a slow mobile connection the first paint can show the expanded nav and English text. Then the nav collapses, the panels fade out and back in, and the text switches to kk/ru. That is a layout shift that can lower the Lighthouse score below the 90 that NFR-06 asks for, plus a flash of English for kk/ru visitors.
- **Fix:**
  1. Run Lighthouse mobile on the hosted site.
  2. If CLS shows up, add a small blocking script (`js/boot.js`, not deferred) in `<head>` that only adds `js` and sets `<html lang>` from `?lang` or localStorage.
  3. Or show the `.reveal` panels by default and animate them only after the `js` class is set.

**F-08 · Usability / security of the mailto: link · low · possible**
- **Where:** `src/js/contact.js:109-117`, `:156`, `:159`.
- **What is wrong:**
  - A 1000-character Kazakh or Russian message produces a mailto URL of **5,864 characters** (measured). Some handlers, such as Outlook on Windows and older system handlers with a ~2 KB limit, truncate or ignore URLs that long.
  - The fallback link ("E-mail app did not open? Click here.") uses the same `href`, so if the app did not open, the fallback will not open it either.
  - The `mailto:` build itself is safe: all parts go through `encodeURIComponent` and CRLF is handled.
- **Fix:**
  - If `href.length > 2000`, show the recipient address and offer to copy the message with `navigator.clipboard.writeText`.
  - Or lower the message limit for the mailto hand-off.
  - Give the fallback link descriptive text instead of "Click here".

**F-09 · Accessibility / correctness · low · confirmed**
- **Where:** `src/js/main.js:58` (`return name || 'index.html';`).
- **What is wrong:** When the 404 page is served at a folder-style URL, Home is marked as the current page.
- **Evidence:** Requesting `/blog/` returned the 404 page with nav `['Главная:page', 'Образование:null', …]`.
- **Fix:** Treat an empty file name as `index.html` only when `location.pathname === '/'`, or skip highlighting when `<body data-page="404">` is set.

**F-10 · Maintainability · low · confirmed**
- **Where:** the header and footer blocks in all 5 HTML pages; `style.css:312-313` and `:376-377`; `docs/03_design.md` architecture block.
- **What is wrong:**
  - The ~35-line header and footer are copied 5 times. NFR-07 asks for this shared structure to be documented in AGENTS.md, but AGENTS.md lists only the elements, not the canonical markup.
  - The `.is-active` class duplicates `aria-current` styling.
  - `03_design.md` lists only `avatar.svg` and `favicon.svg` and does not mention the 5 pixel SVGs or the easter eggs in `main.js`.
- **Fix:**
  - Put the canonical header and footer snippet in AGENTS.md, with a check such as `diff <(sed -n '/<header/,/<\/header>/p' src/index.html) …`.
  - Drop `.is-active` and style only `[aria-current="page"]`.
  - Update the file list in `03_design.md`.

**F-11 · Requirements / submission · low · confirmed**
- **Where:** `submission.json`; `README.md:10` and `:18`.
- **What is wrong:**
  - `submission.json` still has `"student_id": ""`, `"full_name": ""`, `"site_url": "https://"` and `"repo_url": "https://github.com/"`.
  - The README website link is `SITE_URL_PENDING`.
  - `README.md:10` publishes the student ID in the public repository (and the repo name contains it). NFR-04 only covers the site itself, and the course template probably requires this.
- **Fix:**
  - Fill in `submission.json` and the README URL before tagging `v1.0`.
  - Check with the course whether the student ID is required in the README.

### Overall verdict
The code is clean and safe in the browser: it uses no `innerHTML` with user data, `?lang=` is checked against the three supported languages, the CSP causes no violations, and the three dictionaries match exactly with all grader markers present.
The real risks are the keyboard order of the mobile menu, projects with no HTTPS evidence links (with a test that passes without checking them), and a privacy statement and headers that have not been checked on InfinityFree.
Fix F-01 to F-05, then run the suite against the HTTPS site with `BASE_URL` before submitting.
````

## Output used

- 11 findings F-01 to F-11. Accepted F-01, F-02, F-06, F-09, F-11; corrected F-03 and F-10; rejected F-05, F-08, F-04 (meta CSP part) and F-07 for v1.0. Full decision table with reasons and evidence in `docs/05_ai_review.md`.
- Its local test-server idea became `tests/serve.py`.

## Problems found

- F-05 (e-mail "typo") was wrong: the address really is spelled `r_zhenigsbek`; the agent guessed from my name.
- F-08 and F-07 describe real but rare risks; the suggested fixes add more code than the risk justifies before measuring on the host.
- F-04 is partly outside my control (the InfinityFree bot challenge).

## Changes made

- Commit `c9ee8ba`: nav moved after the menu button in all pages with CSS order rules; GitHub source link on the website project in three languages; privacy wording about cookies in three languages; 404 page no longer marks Home; `tests/serve.py`; T-04, T-10, T-15 stricter; new T-17.
- `docs/03_design.md` file list and storage section updated.

## Verification sources

- New tests T-17 and T-04 fail on the code before the fix (`docs/evidence/tests/regression_T17_T04_before_fix.txt`) and pass after.
- Full suite after the fixes: 32 passed, 4 skipped (`docs/evidence/tests/run3_after_review_fixes_results.json`).
- My own thread message confirming the e-mail spelling (for rejecting F-05).
