# Agent instructions

Instructions for any AI coding agent (and for me) working in this repository.

## Scope

- A static, three-language (Kazakh `kk`, Russian `ru`, English `en`) personal website for Rakhat Zhenisbek, KBTU student. Files in `src/` are uploaded as they are to InfinityFree `htdocs/`.
- Pages: `index.html` (intro, plans), `education.html` (education, subjects), `activities.html` (activities, projects), `contact.html` (contact, privacy), `404.html`.
- In scope: content, layout, language switching, contact form that opens the visitor's own e-mail app (`mailto:`), docs in `docs/`, AI records in `ai/`.
- Out of scope: login/authentication, server code, database, analytics, cookies, third-party scripts, CDNs, paid services.
- Never invent facts about Rakhat. Personal content must come from Rakhat. Never add a phone number, home address, student ID, grades, documents or private photos to `src/`.

## Commands

No build step and no dependencies are needed to run the site.

| Task | Command |
| --- | --- |
| Serve locally | `python3 -m http.server 8080 -d src` then open http://localhost:8080 |
| Automated checks (Playwright, Chromium, desktop 1280 px and mobile 375 px projects) | `cd tests && npm install && npx playwright test` (set `BASE_URL=https://...` to test the deployed site) |
| Find insecure URLs | `grep -rn "http://" src/` must print nothing |
| Check markers | `grep -c 'data-testid="lang-' src/*.html` must be 3 for every page |

## Conventions

- Semantic HTML: one `<h1>` per page, `<header>`, `<nav>`, `<main id="main">`, `<footer>`, skip link first in `<body>`.
- Every translatable text node has `data-i18n="key"`; translated attributes use `data-i18n-attr="attr:key;attr2:key2"`. The English text in the HTML is the fallback when JavaScript is off.
- All translations live in `src/js/translations.js` (`TRANSLATIONS.kk/ru/en` must have the same keys). Do not put text in other JS files; use `t(key)`.
- Required grader markers, never rename: `data-testid="lang-kk|lang-ru|lang-en"` on every page, `data-testid="menu"` on the mobile menu button, `data-section` = intro, education, subjects, activities, projects, plans, contact, privacy.
- `<html lang>` must equal the active language. Every page: `<meta charset="utf-8">`, viewport meta, meaningful `<title>` with `data-i18n`.
- CSS: one file `src/css/style.css`, custom properties for colours, mobile-first, no fixed widths over 320 px, respect `prefers-reduced-motion`.
- JS: vanilla ES2017+, no inline scripts or `onclick` (CSP in `.htaccess` forbids them), wrap `localStorage` in try/catch, use `textContent` not `innerHTML` for user input.
- External links: `https://` only, `target="_blank" rel="noopener noreferrer"`.
- Commits: small and meaningful, imperative mood ("Add Kazakh translations for contact page").

## Acceptance criteria

The full list is in `docs/requirements.csv` (AC-01 to AC-10) and every AC is tested in `docs/tests.csv`. Short version:

- RU/KK/EN buttons on every page translate all visible text and set `<html lang>` (AC-01, AC-02).
- Education, subjects, activities and projects blocks show real content (AC-03, AC-04).
- Contact form shows translated errors and opens the e-mail app; no phone or address anywhere (AC-05, AC-06).
- At 375 px the menu opens with `aria-expanded="true"` and nothing scrolls sideways (AC-07).
- The language choice survives page changes and reloads (AC-08); keyboard-only use works (AC-09); 404 page is translated (AC-10).

- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
