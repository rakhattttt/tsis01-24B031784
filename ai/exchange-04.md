---
id: 4
date: 2026-12-01
tool: Claude Code (claude.ai cloud session), general-purpose sub-agent
model: Claude Opus 5.5 (claude-opus-5-5)
stage: debugging
---
## Prompt summary

Reported a concrete failure: deleting "Shymkent" from the English HTML did not make T-03 fail. Asked for reproduction on a copy, root cause, the real user risk, a fix limited to tests/ (new T-16 and a no-JavaScript T-03) and a full re-run.

## Exact prompt

````text
Debug a problem in my test suite. Repository: /home/user/w/tsis01-24B031784 (static site in src/, Playwright tests in tests/, run with: cd tests && npx playwright test; @playwright/test 1.63.0 is installed, Chromium only, do NOT run "playwright install").

Observed problem: I deleted the word "Shymkent" from the English text inside src/education.html (the <dd data-i18n="edu.school.value"> element) and test T-03 in tests/specs/content.spec.js still PASSED. Expected: a missing fact in the page should make a test fail. The site uses data-i18n keys; src/js/i18n.js replaces element text with values from src/js/translations.js on load.

Please:
1. Reproduce it on a temporary copy of src/ (do not leave src/ changed), find the root cause and explain it in 2-4 sentences.
2. Explain what real user-facing risk this hides (think: visitors with JavaScript turned off, and the English text in HTML drifting away from the dictionary).
3. Fix it in tests/ only: (a) add a test "T-16 HTML fallback text equals the en dictionary" that, for every page, compares the textContent of each [data-i18n] element in the raw HTML (JavaScript disabled) with TRANSLATIONS.en[key], and (b) make T-03 also run with JavaScript disabled. Do not edit src/. If the new test finds real mismatches in the site, list them exactly (file, key, HTML text, dictionary text) instead of hiding them.
4. Run the whole suite and give me the exact summary line.
Do not run git.
````

## Complete response

````markdown
**Root cause:** I reproduced it. I copied src/ to the scratchpad, removed ", Shymkent" from the `<dd data-i18n="edu.school.value">` in the copy, served the copy on port 8091 and ran T-03 with BASE_URL. It passed in both desktop and mobile. T-03 runs with JavaScript on. On load, `applyTranslations()` in src/js/i18n.js sets each `[data-i18n]` element's text to `TRANSLATIONS[lang][key]`. In src/js/translations.js, `en["edu.school.value"]` still says "School No. 72 named after S. Nurmagambetov, Shymkent", so the edited HTML text is overwritten before the assertion runs. T-03 was only checking the dictionary, never the English text written in the HTML. Afterwards I stopped the server and deleted the copy. src/ was never changed.

**The real risk this hides:** The English text in the HTML is the version visitors without JavaScript get. That includes scripts that are blocked or fail to load, and search crawlers and link-preview bots that don't run JS. If that text drifts from `TRANSLATIONS.en`, those visitors see wrong or missing facts, like the school without "Shymkent". All tests stay green because every JS-on test only sees the dictionary text. The same drift also means people see different text before and after the swap.

**The fix (only tests/specs/content.spec.js changed):**
- I moved the T-03 checks into a shared `checkEducationPage(page)`. The original T-03, with its title unchanged, still runs with JS on.
- A new `test.describe('JavaScript disabled')` block uses `test.use({ javaScriptEnabled: false })` and contains:
  - **T-03 … (no JavaScript):** the same checks against the raw HTML. With JS off, the CSS hides the menu button and shows the nav, so clicking the nav link still works on mobile.
  - **T-16 HTML fallback text equals the en dictionary:** fetches `/js/translations.js` from the server under test and evaluates it with Node `vm` to get `TRANSLATIONS.en`, so it also works with BASE_URL. Then, for all 5 pages, it compares each `[data-i18n]` element's textContent with `TRANSLATIONS.en[key]`. HTML whitespace is collapsed and trimmed, but a no-break space still counts as a difference. A key missing from the dictionary also counts as a mismatch. It lists every mismatch as {file, key, html, dictionary} and records how many elements it checked.
- On the copy without "Shymkent", both new tests fail as they should. JS-off T-03 fails with "Expected substring Shymkent". T-16 reports:
  `{ file: "education.html", key: "edu.school.value", html: "School No. 72 named after S. Nurmagambetov", dictionary: "School No. 72 named after S. Nurmagambetov, Shymkent" }`

**What it found on the real site:** No mismatches. All 132 `[data-i18n]` elements on the 5 pages match `TRANSLATIONS.en`, so there was nothing to report.

**Full suite (`cd tests && npx playwright test`), with src/ unchanged.** The last two lines are:
```
  5 skipped
  29 passed (18.9s)
```
Total: 34 tests. The 5 skips are `test.skip` conditions that were already in the suite:
- T-10 in both projects
- T-15 in both projects
- T-07 in desktop, because it runs only in mobile

I did not run git or `playwright install`. The run also rewrote tests/results/results.json and tests/test-results/, which is normal reporter output.
````

## Output used

- Root-cause explanation (i18n.js overwrites the HTML text from `TRANSLATIONS.en`, so JS-on tests never see the HTML fallback).
- The new tests in `tests/specs/content.spec.js`: T-03 (no JavaScript) and T-16. Commit with message "Test the no-JavaScript HTML fallback".

## Problems found

- None in the fix itself. I checked one detail: T-16 evaluates `translations.js` with Node `vm`; this is safe only because the file is my own and is served by my own test server or my own host.
- The agent ran the suite while another agent was editing CSS, so I re-ran the suite myself afterwards.

## Changes made

- Added T-16 to `docs/tests.csv` and mapped it to NFR-07 and NFR-03 (fallback content).
- Defect D-01 in `docs/04_testing.md`: "test gap: HTML fallback text not checked", fixed by this exchange.

## Verification sources

- Agent's mutation run: on a copy without "Shymkent" both new tests fail with `Expected substring Shymkent` and the T-16 mismatch list.
- Full suite after the fix: 29 passed, 5 skipped (my own re-run is in `docs/04_testing.md`).
- 132 `[data-i18n]` elements on 5 pages match the dictionary.
