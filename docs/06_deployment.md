# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Used for | URL | HTTPS |
| --- | --- | --- | --- |
| InfinityFree (free plan) | hosting the website | https://r24b031784.xo.je | yes, InfinityFree's shared certificate for free subdomains (issued automatically; the dashboard says custom SSL is not supported for free subdomains) |
| GitHub | public source repository | https://github.com/rakhattttt/tsis01-24B031784 | yes |
| Claude Code (claude.ai) | vibe coding platform | used through claude.ai; the sessions are private to my account, so the public evidence is in `ai/` | yes |

No host or domain was bought. `xo.je` is one of InfinityFree's free subdomain extensions; I chose it because the dashboard did not accept the `freedev.app` form I tried first.

## Public URL

https://r24b031784.xo.je

## Release tag

`v1.0`. Its full 40-character commit SHA (`git rev-parse v1.0`) is given in the submission form. A file cannot contain the SHA of the commit it is part of, so it is not written here.

## Launch date

5 December 2026 (the site went live on InfinityFree; release tag `v1.0` created the same day).

## Steps

1. Created an InfinityFree account and a hosting account with the free subdomain `r24b031784.xo.je` (1 December 2026, 15:28 UTC+5). SSL: automatic for free subdomains.
2. Uploaded the contents of `src/` (including the hidden `.htaccess`) into `htdocs/` with the InfinityFree File Manager (over HTTPS) and removed InfinityFree's default `index2.html` (5 December 2026). The first attempt still showed InfinityFree's "Your domain is ready!" page because the files were not yet in the `htdocs` root; after moving them there the site opened.
3. Opened the HTTPS URL in a browser, then ran the automated suite against it (`BASE_URL=https://r24b031784.xo.je npx playwright test`) and checked every page in all three languages on desktop and on a phone.

## Screenshots

All screenshots were taken from the public HTTPS site on 5 December 2026 (Chromium, 1280×800 desktop and 375×812 phone). The full set (every page in kk and ru, home in en, open mobile menu, 404) is in `evidence/screenshots/hosted/`.

| Desktop, Home (KK) | Phone, Home (KK) | Phone, menu open (KK) |
| --- | --- | --- |
| ![](evidence/screenshots/hosted/desktop_index_kk.png) | ![](evidence/screenshots/hosted/mobile_index_kk.png) | ![](evidence/screenshots/hosted/mobile_menu_open_kk.png) |

| Desktop, Education (RU) | Phone, Activities (RU) | Desktop, 404 (RU) |
| --- | --- | --- |
| ![](evidence/screenshots/hosted/desktop_education_ru.png) | ![](evidence/screenshots/hosted/mobile_activities_ru.png) | ![](evidence/screenshots/hosted/desktop_404_ru.png) |

## Checks on hosted site

**Automated, against https://r24b031784.xo.je (5 December 2026):** `BASE_URL=https://r24b031784.xo.je npx playwright test` → **34 passed, 0 failed, 2 skipped** (the two skips are the phone-only tests T-07 and T-17 in the desktop project). Result file: `evidence/tests/run4_hosted_results.json`; rows `H-01` to `H-17` in `tests.csv`.

The first hosted run had 10 failures because of the host's anti-bot check, not because of the site (defect D-07 in `04_testing.md`).

**Page-by-page check** (`evidence/screenshots/hosted/hosted_checks_log.txt`): all 4 main pages × 3 languages × desktop and phone returned HTTP 200 with the right `<html lang>` and a translated title; page width on the phone was exactly 375 px (no horizontal scroll); an unknown URL returned HTTP 404 with the Russian 404 page.

**What the host sends:** HTTPS with InfinityFree's certificate; `Content-Security-Policy` with `default-src 'self'` and `object-src 'none'`, `X-Content-Type-Options: nosniff`, `Permissions-Policy` and the other headers from `.htaccess`; `http://` redirects to `https://` (T-15). Kazakh letters render correctly (screenshots). No console errors or failed requests on any page in any language (T-14).

**Cookies:** the only cookie on the hosted site is `__test`, set by InfinityFree's anti-bot check. This confirms the privacy statement wording added for defect D-04.

**Manual check on a phone and in a second browser:** see "Manual user testing" in `04_testing.md`.

## Hosting limitations

- **Bot protection:** InfinityFree's free plan answers a new visitor with a short JavaScript check (`aes.js`) that sets the cookie `__test` and reloads the page (confirmed on 5 December 2026). Real browsers pass it automatically in under a second; tools without JavaScript (for example `curl`) and browsers with JavaScript turned off only see the check page, so the no-JavaScript fallback works only for visitors who already have the cookie.
- **Outage seen at setup:** when the account was created the dashboard warned that websites on one InfinityFree server IP were unreachable. If the site does not open, the cause can be on the host's side; the repository has the full source.
- **No server-side e-mail:** PHP `mail()` is disabled on the free plan, so the contact form opens the visitor's own e-mail app (`mailto:`). Very long Cyrillic messages make a long `mailto:` link that some mail apps may cut; the address is shown on the page as a fallback.
- **Limits of the free plan:** daily hit and CPU limits, no custom SSL on free subdomains, possible inactivity rules. A personal site with little traffic stays far below them.
- **`.htaccess` support:** headers apply only where the host enables `mod_headers`; see T-15 for what the host actually sends.
