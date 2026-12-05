# Testing, security and quality

All test IDs, the acceptance criterion each one covers and the results are in [`tests.csv`](tests.csv): rows `T-xx` are the local run (1 December 2026), rows `H-xx` are the same tests run against the public HTTPS site (5 December 2026). The source of the automated tests is in `tests/specs/`.

## Traceability

| AC | User story | Tests | Result (local) |
| --- | --- | --- | --- |
| AC-01 RU switch | US-01 | T-01 | PASS |
| AC-02 KK on every page | US-01 | T-02 | PASS |
| AC-03 Education content | US-02 | T-03 (with and without JavaScript), T-16 | PASS |
| AC-04 Activities, projects, HTTPS links | US-03 | T-04 | PASS (after fix D-03) |
| AC-05 Form errors translated | US-04 | T-05 | PASS |
| AC-06 Valid form, no phone/address | US-04 | T-06 | PASS |
| AC-07 Mobile menu, no horizontal scroll | US-05 | T-07 | PASS |
| AC-08 Language kept | US-06 | T-08 | PASS |
| AC-09 Keyboard | US-07 | T-09, T-17 | PASS (after fix D-02) |
| AC-10 Translated 404 | US-01 | T-10 | PASS |
| extra | — | T-11 links, T-12 meta/alt, T-13 sections, T-14 console, T-15 headers (hosted only), T-16 fallback text | PASS |

## Automated checks

- **Tool:** Playwright `@playwright/test` 1.63.0 with Chromium, two projects: desktop 1280×800 and mobile 375×812 (touch). 17 tests (T-01 to T-17), 36 runs in total. Firefox and WebKit could not be downloaded in my cloud environment (blocked download), so other browsers are covered by the manual test.
- **Local server:** `tests/serve.py` serves `src/` with the same security headers as `.htaccess` and returns `404.html` for unknown URLs, so CSP problems and the 404 page are caught locally.
- **Runs (all on 1 December 2026):**

| Run | When | Result | Evidence |
| --- | --- | --- | --- |
| 1 | after the first test suite (exchange 3) | 25 passed, 5 skipped | `evidence/tests/run1_local_results.json` |
| 2 | after the debugging fix and the pixel theme (exchanges 4, 5) | 29 passed, 5 skipped | `evidence/tests/run2_after_restyle_results.json` |
| 3 | after the review fixes (exchange 6) | 32 passed, 4 skipped | `evidence/tests/run3_after_review_fixes_results.json` |
| 4a | against the hosted HTTPS site, 5 December 2026 (first try) | 10 failed: T-03 without JavaScript, T-10, T-11, T-15 and T-16 in both projects (all from defect D-07, a problem of the test harness, not of the site) | console output in `06_deployment.md` |
| 4b | against the hosted HTTPS site, 5 December 2026, after fixing D-07 | **34 passed, 0 failed, 2 skipped** | `evidence/tests/run4_hosted_results.json` |

Skipped tests are expected: T-07 and T-17 run only in the mobile project, T-15 needs the HTTPS host.

- **Proof that the tests can fail:** the test agent broke copies of the site (English text in the Russian dictionary, form script off, a planted `+7 701` phone number, an `http://` link) and the matching tests failed. T-04 and T-17 fail on the code before the review fixes (`evidence/tests/regression_T17_T04_before_fix.txt`).
- **Other automated checks:** dictionary key check (115 keys in kk, ru and en, every used key exists); `grep -rn "http://" src/` prints nothing; colour contrast of every text pair ≥ 4.79:1 (measured by the review agent).

## Manual user testing

Done on 5 December 2026 on the public site https://r24b031784.xo.je by **another person: a friend of mine who studies at Satbayev University** (name not published). Device: iPhone 17 with Chrome; second browser for M-06: Microsoft Edge on desktop. I gave the tasks from [`manual_test_checklist.md`](manual_test_checklist.md) and wrote down the outcome.

| ID | Task | Result | What happened |
| --- | --- | --- | --- |
| M-01 | Open the site on the phone and switch to Kazakh | PASS | worked |
| M-02 | Find which school I finished | PASS | found on the Education page |
| M-03 | Switch to Russian and find my hobbies | PASS | worked |
| M-04 | Send a message, first with empty fields | PASS | the empty form was not sent (errors shown); the filled message in Russian was handed to the mail app |
| M-05 | Anything hard to read, cut off or overlapping on the phone? | PASS | no problems reported |
| M-06 | Same site in a second browser (Edge); Kazakh letters | PASS | no problems reported |
| M-07 | Anything wrong or strange in the Kazakh or Russian text? | PASS | no problems reported |

No new defects were found in the manual test. Limitation: the notes are short because I recorded the outcome per task, not a full think-aloud protocol.

## Defects and corrections

| ID | Found by | Defect | Fix | Verified by |
| --- | --- | --- | --- | --- |
| D-01 | test agent (exchange 3) | Removing a fact from the HTML did not fail any test: i18n.js re-fills text from the dictionary, so the no-JavaScript fallback was never tested | T-03 also runs without JavaScript; new T-16 compares every fallback text with the English dictionary (exchange 4, `2a2d212`) | T-03, T-16 fail on a broken copy, pass on the site |
| D-02 | review agent F-01 | Mobile menu: after opening it with the keyboard, Tab jumped to the footer | `<nav>` moved after the menu button in all pages, CSS `order` keeps the desktop layout (`c9ee8ba`) | T-17 fails before, passes after |
| D-03 | review agent F-02 | Projects had no HTTPS evidence link and T-04 passed on an empty list | GitHub source link added in kk/ru/en; T-04 requires ≥ 1 link (`c9ee8ba`) | T-04 fails before, passes after |
| D-04 | review agent F-03 | Privacy statement said "no cookies", but the free host can set an anti-bot cookie | Statement reworded in kk/ru/en (`c9ee8ba`) | text review; cookie check on the host in `06_deployment.md` |
| D-05 | review agent F-09 | 404 page marked Home as the current page | `data-page="404"` and a check in `main.js` (`c9ee8ba`) | manual check of the 404 page |
| D-06 | me, screenshots | First-version placeholders and `name@example.com` recipient | Real content and KBTU address (`95c8ab7`) | T-03, T-06 |
| D-07 | hosted test run 4a | On the free host 10 test runs failed: InfinityFree answers a new visitor with a JavaScript check (`aes.js`) that sets the cookie `__test`; fresh test contexts, the no-JavaScript tests and API requests (which did not use the network proxy) got the check page instead of the site. The site itself was fine in a normal browser | `tests/global-setup.js` passes the check once like a visitor and every test starts with that cookie; API requests use the proxy | run 4b: 34 passed |

## HTTPS, input validation, secrets, authentication, failure handling, backup

- **HTTPS:** the site is served from `https://r24b031784.xo.je` with InfinityFree's shared certificate (free subdomains get it automatically). `.htaccess` redirects `http://` to `https://` and sends HSTS. Every URL in the site is relative or `https://` (T-11 and `grep`).
- **Content-Security-Policy:** `default-src 'self'`, no inline scripts or styles, `object-src 'none'`, `frame-ancestors 'none'`, plus `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`. Checked locally by `tests/serve.py` (no CSP violations) and on the host by T-15.
- **Input validation:** the contact form checks name (2 to 60 characters), e-mail format and message (10 to 1000 characters) and shows translated inline errors with `aria-invalid` and `aria-describedby`. Values are only put into a `mailto:` link through `encodeURIComponent`; nothing is written into the page with `innerHTML`. The `?lang=` parameter is accepted only if it is exactly `kk`, `ru` or `en` (the review agent tried `<img onerror>`, `__proto__` and quotes).
- **Secrets:** the site has no API keys, passwords or tokens. Hosting and GitHub passwords are not in the repository, the report or the form; the review agent searched the files and the git history.
- **Authentication:** not used. There is no private content, so a login would only add risk; the brief says a cosmetic login gets no credit.
- **Graceful failure:** without JavaScript every page shows complete English content and the form is replaced by a note; blocked `localStorage` (private mode) falls back to the `?lang=` parameter; unknown URLs show the translated 404 page; all animations stop under `prefers-reduced-motion`.
- **Backup:** full history in the public GitHub repository with the release tag `v1.0`; a copy of the repository is also kept in my course project folder. The hosted copy can be restored by uploading `src/` again.
