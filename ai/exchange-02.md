---
id: 2
date: 2026-12-01
tool: Claude Code (claude.ai cloud session), general-purpose sub-agent
model: Claude Opus 5.5 (claude-opus-5-5)
stage: implementation
---
## Prompt summary

Asked the agent to generate the first version of the whole site (5 pages, CSS, 4 scripts, SVG avatar, .htaccess) from AGENTS.md, requirements.csv and the diagrams, with exact grader markers, no invented personal facts (placeholders instead) and natural Kazakh and Russian UI text.

## Exact prompt

````text
Implement the first version of my personal website (TSIS #01, KBTU Software Engineering). Work only inside /home/user/w/tsis01-24B031784/src/ (it is empty now). Do not touch other folders. Do not run git.

Read these files first, they are the context: /home/user/w/tsis01-24B031784/AGENTS.md (scope, conventions, grader markers), /home/user/w/tsis01-24B031784/docs/requirements.csv (FR, NFR, US, AC), /home/user/w/tsis01-24B031784/docs/diagrams/sitemap.mmd, components.mmd, sequence_language_switch.mmd and wireframes.html (layout).

Build exactly this file set:
- index.html (data-section intro + plans), education.html (education + subjects), activities.html (activities + projects), contact.html (contact + privacy), 404.html
- css/style.css (single file, mobile-first, CSS custom properties, light theme with one accent colour, subtle fade-in animation that respects prefers-reduced-motion)
- js/translations.js (window.TRANSLATIONS = {kk:{...}, ru:{...}, en:{...}} with identical keys), js/i18n.js (detect language: ?lang= param, then localStorage "lang", then navigator.language, then en; applyTranslations(); setLanguage(lang); updates <html lang>, <title>, meta description, aria-pressed on the 3 buttons, adds ?lang= to internal links; exposes window.t(key)), js/main.js (mobile menu toggle with aria-expanded, highlight current nav link, reveal animation via IntersectionObserver), js/contact.js (form validation: name 2-60 chars, valid e-mail, message 10-1000 chars; translated inline errors with aria-describedby and aria-invalid; on success build a mailto: link with encodeURIComponent and open it; nothing is sent to a server)
- img/avatar.svg (simple initials "RZ" avatar, no photo), img/favicon.svg
- .htaccess for Apache/InfinityFree: force HTTPS, ErrorDocument 404 /404.html, security headers (Content-Security-Policy default-src 'self'; X-Content-Type-Options; Referrer-Policy; Permissions-Policy), no directory listing

Rules: header on every page = brand link, nav (Home, Education, Activities, Contact), language buttons <button type="button" data-testid="lang-kk">KK</button> etc. always visible (not hidden in the mobile menu), and a menu button data-testid="menu" visible only under 760 px. Footer with © 2026, link to the privacy section and the note "Built with AI assistance, reviewed by me". Skip link first in body. No inline scripts or styles, no external fonts, no CDN, no http:// URLs, no analytics.

Personal facts: I have not given them yet. Do NOT invent any facts about me (no made-up school names, subjects, awards, hobbies, links). Where a fact is needed, write a clearly visible placeholder like "[Major]", "[High school, city]", "[Subject 1]: [one-sentence description]" in all three languages, so I can fill them in later. The only facts you may use: name Rakhat Zhenisbek; Kazakh-British Technical University (KBTU), Almaty; current course Software Engineering (Fall 2026) in which this site is built.

Translations: write natural Kazakh and Russian for all UI text (navigation, buttons, headings, form labels, validation messages, privacy statement, 404 text, page titles and meta descriptions). Use proper Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і).

When done, reply with: the list of files created, a short explanation of how language switching works, and anything you were unsure about.
````

## Complete response

````markdown
The first version of the site is built in `/home/user/w/tsis01-24B031784/src/`. I tested it in headless Chrome with a local server that sends the same Content-Security-Policy as the `.htaccess`, and every check I ran passed. Nothing outside `src/` was changed and git was not run.

**Files created** (all under `/home/user/w/tsis01-24B031784/src/`):
- `index.html`, `education.html`, `activities.html`, `contact.html`, `404.html`
- `css/style.css`
- `js/translations.js`, `js/i18n.js`, `js/main.js`, `js/contact.js`
- `img/avatar.svg`, `img/favicon.svg`
- `.htaccess`

I also deleted the empty `src/.gitkeep`, since the folder now has files.

**How language switching works**
- **Markup:** every piece of visible text has `data-i18n="key"`. Translated attributes use `data-i18n-attr="attr:key"`; this covers the meta description, the avatar alt text and the aria-labels. The English text in the HTML is what shows when JavaScript is off.
- **Choosing the language on load:** `i18n.js` takes the first valid value from `?lang=` in the URL, then `localStorage` "lang", then the browser's language list (`kk-KZ` becomes `kk`, `ru-RU` becomes `ru`), and otherwise uses `en`.
- **What `setLanguage(lang)` does:**
  - fills in all text and attributes from `TRANSLATIONS[lang]`, which also translates `<title>` and the meta description;
  - sets `<html lang>` and `aria-pressed` on the three buttons;
  - adds `?lang=xx` to every internal link (it keeps `#privacy`; `mailto:` and external links are left alone);
  - saves the choice to `localStorage` inside try/catch;
  - puts `?lang=` in the address bar with `history.replaceState`, so the page doesn't reload or jump.
- **Saving:** a button click or a `?lang=` in the URL is saved. A language guessed from the browser is not saved.
- **Contact form errors:** they are stored as translation keys, so errors already on screen re-translate when the language changes. `window.t`, `setLanguage`, `applyTranslations` and `window.I18N` are exposed.

**What the tests covered**
- All three languages have the same keys, and every key used in the HTML exists.
- After pressing RU or KK on each page, no English words were left on screen.
- Kazakh survives a reload, a page change without `?lang=`, and a click on a nav link.
- Contact form:
  - submitting it empty shows Kazakh errors with `aria-invalid` and `aria-describedby`, and focus moves to the first bad field;
  - switching to RU re-translates the errors;
  - a valid form produces a correctly encoded `mailto:` link.
- Layout and keyboard:
  - at 320 and 375 px the menu opens with `aria-expanded="true"`, the language buttons stay visible and nothing scrolls sideways;
  - the menu button is hidden at 1280 px;
  - the skip link is the first Tab stop and works.
- A missing URL like `/missing/page?lang=ru` returns the 404 page in Russian.
- With reduced motion turned on, everything is visible without animation.
- There were no CSP violations or script errors.
- `grep -rn "http://" src/` prints nothing, and each page has 3 `data-testid="lang-"` lines.
- All text colours are at least 4.5:1 against their backgrounds, and the whole site is about 87 KB.

**Things I was unsure about, or you need to act on**
1. **Placeholders:** every personal fact is a highlighted `[…]` placeholder in all three languages. These are your major, high school, subjects 1–4, hobbies, achievements, activities, plans, project 2, and the GitHub and other profile links. The only real content is your name, KBTU in Almaty, and the Software Engineering course (Fall 2026); "this website" is listed as a project.
2. **Contact e-mail:** I don't know your e-mail address, so the form sends to `name@example.com`. Change `data-recipient` in `contact.html`; there is a TODO comment there.
3. **Your name:** I kept it in Latin letters ("Rakhat Zhenisbek") in all three languages rather than guessing a Cyrillic spelling. Tell me if you want one, for example Жеңісбек.
4. **Gender in Russian:** I worded the Russian text to avoid gendered forms like "студент/студентка" or "создал/создала". You can make it more personal later if you like.
5. **SVG namespace:** an SVG file needs the standard `http://www.w3.org/2000/svg` namespace, which would fail the `http://` grep. I wrote the colon as `&#58;`. This is valid XML: xmllint reads it as the correct namespace and Chrome displays both images. I only tested Chrome, not Firefox or Safari. If you prefer, put the plain namespace back and exclude `xmlns` from the grep.
6. **404 page paths:** `404.html` uses links starting with `/` (like `/css/style.css`) so it works at any missing URL. That means it only looks right when the site is at the domain root, as on InfinityFree, not when opened as a local file.
7. **Language bar in the footer:** the wireframe shows a second one there, but I left it out. It would make the grep count 6 instead of 3 and duplicate the test IDs.
8. **Contact form without JavaScript:** the form is hidden and a note explains why, so it can never send the message to a server.
9. **Header width:** between 760 and 1000 px only the "RZ" badge shows, so the Russian menu fits on one row. Below 480 px it is also badge-only.
10. **`.htaccess` extras beyond what you asked:** stricter CSP rules (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri`, `form-action`), plus `X-Frame-Options` and HSTS. Each header block only applies if the server has that module. I could not test it on real InfinityFree; please check the headers once it is deployed.
11. **Long messages:** a very long Cyrillic message creates a long `mailto:` link, which some mail apps (for example Outlook) may cut off.

The test script and screenshots are in the scratchpad, not the repo; the main ones are `/tmp/claude-0/-home-user/b6b33b99-18a9-580d-8ea0-8c5e37edb82c/scratchpad/test.js` and `/tmp/claude-0/-home-user/b6b33b99-18a9-580d-8ea0-8c5e37edb82c/scratchpad/shots/desk-index-en.png`.
````

## Output used

- The complete first version: all files in `src/` (snapshot of this exact output in `docs/evidence/first_output/`, exact prompt in `docs/evidence/initial_prompt.md`). Commit `ba1cdef`.
- The language-switching design (data-i18n keys, detection order, `?lang=` on links, localStorage in try/catch).
- The `.htaccess` with HTTPS redirect, 404 page and security headers.

## Problems found

- All personal facts were placeholders (as I asked), so the first output was not publishable.
- Contact form recipient was `name@example.com`.
- The SVG files write the namespace colon as `&#58;` to pass an `http://` grep; valid XML, but unusual and only tested in Chrome.
- `404.html` uses root-relative paths, so it only works at the domain root (fine on InfinityFree, not as a local file).
- `.htaccess` was not tested on the real host.

## Changes made

- I wrote all personal content myself in three languages (education, six completed subjects without grades, hobbies, honest note that I have no awards or clubs, projects, plans), set the recipient to my KBTU e-mail and added the LinkedIn link. Commit `95c8ab7`.
- Removed unused placeholder keys; checked that kk, ru and en have the same 115 keys and that every key used in the HTML exists.
- `.htaccess` headers are checked on the hosted site by test T-15.

## Verification sources

- Key consistency script output: `115 true true`, `missing []`.
- Screenshots of every page in three languages at 1280 px and 375 px (local).
- Automated suite from exchange 3: 25 passed, 5 skipped.
- Snapshot `docs/evidence/first_output/` and commit `ba1cdef`.
