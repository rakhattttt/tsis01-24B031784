# Design

## Sitemap and wireframes

Sources are in [`diagrams/`](diagrams/): `sitemap.mmd` (Mermaid), `wireframes.html` (low-fidelity wireframes as plain HTML boxes) and PNG renders of each.

![Sitemap](diagrams/sitemap.png)

| Desktop, Home | Mobile, Home | Desktop, Contact |
| --- | --- | --- |
| ![](diagrams/wireframe_desktop_home.png) | ![](diagrams/wireframe_mobile_home.png) | ![](diagrams/wireframe_desktop_contact.png) |

On desktop the navigation and the KK/RU/EN buttons sit in one header row. Below 760 px the navigation collapses behind a menu button (`data-testid="menu"`), but the language buttons stay visible in the header, so a visitor can change language on any page without opening the menu.

## UML diagrams

Both diagrams are editable Mermaid sources.

- **Sequence diagram** `diagrams/sequence_language_switch.mmd`: a visitor opens a page, the language is detected, the visitor presses KK and moves to another page in Kazakh (US-01, US-06; AC-02, AC-08).
- **Component diagram** `diagrams/components.mmd`: pages, stylesheet, scripts, dictionary, `localStorage`, hosting and the visitor's e-mail app.

![Sequence diagram](diagrams/sequence_language_switch.png)

![Component diagram](diagrams/components.png)

## Architecture and page structure

A static site without a server part. InfinityFree serves the files from `htdocs/` over HTTPS; everything else happens in the browser.

```
src/
  index.html        intro, plans
  education.html    education, subjects
  activities.html   activities, projects
  contact.html      contact (form + links), privacy
  404.html          translated "page not found"
  .htaccess         HTTPS redirect, 404 page, security headers, no directory listing
  css/style.css     one stylesheet, CSS custom properties, mobile-first
  js/translations.js  TRANSLATIONS = {kk, ru, en}: all text, nothing else
  js/i18n.js        language detection and switching, t(key)
  js/main.js        mobile menu, current-page highlight, reveal animation, two easter eggs
                    (3 clicks on the avatar: pixel heart; Konami code: pixel coins)
  js/contact.js     form validation and mailto: link
  img/avatar.svg, img/favicon.svg
  img/pixel-frame.svg, pixel-gamepad.svg, pixel-star.svg, pixel-coin.svg, pixel-heart.svg
                    hand-coded pixel-art decorations (CSS backgrounds, aria-hidden)
```

The visual style is a light "8-bit" theme (added in iteration 2, AI exchange 5): stepped pixel borders, "press start" buttons that move 2 px down when pressed, a pixel avatar frame, a gamepad sprite next to the name and a decorative XP bar. Text stays in the system font for readability, and every animation is switched off under `prefers-reduced-motion`.

Each page has the same skeleton: skip link, header (brand, navigation, language buttons, menu button), `<main id="main">` with one `<h1>` and the content blocks marked with `data-section`, and a footer with the privacy link. Content (the dictionary) is separate from structure (HTML) and presentation (CSS).

## Navigation

- Four links in the header on every page. In the HTML the navigation comes after the language and menu buttons (so that Tab goes from the menu button straight into the opened menu); CSS shows it before them on wide screens; the current page is marked with `aria-current="page"` and highlighted.
- Home has three "quick link" cards to the other pages; the footer links to the privacy statement.
- Below 760 px the menu button toggles the navigation and its `aria-expanded` state; Escape closes it.
- A skip link ("Skip to main content") is the first Tab stop.
- Unknown URLs show `404.html` (set in `.htaccess`) with a link back to Home.

## Language switching

1. Every translatable element has `data-i18n="key"`; translated attributes (alt, aria-label, meta description) use `data-i18n-attr="attr:key"`. The English text inside the HTML is the fallback when JavaScript is off.
2. On load `i18n.js` picks the language in this order: `?lang=` in the URL, the saved choice in `localStorage`, the browser language, then English.
3. `setLanguage(lang)` replaces all texts and attributes, including `<title>` and the meta description, sets `<html lang>`, marks the active button with `aria-pressed="true"`, adds `?lang=xx` to every internal link and writes the choice to `localStorage`.
4. Moving to another page keeps the language in two ways: the `?lang=` parameter on the link and the saved value. If storage is blocked (private mode) the URL parameter still works.
5. Messages created by scripts (form errors, success text) are stored as keys and re-translated when the language changes.

## Storage

- `localStorage` key `lang` with the value `kk`, `ru` or `en`. Nothing else is stored and the site's own code sets no cookies. The free host may add one technical anti-bot cookie (see `06_deployment.md`).
- The contact form keeps nothing: the message exists only in the visitor's e-mail app after they press Send.
- Source files are stored in the public GitHub repository (with full history) and the release is tagged `v1.0`; the hosted copy can be restored from the repository at any time.

## Design decisions and trade-offs

**D-01: Translations in one JavaScript dictionary instead of three copies of every page.**
*Chosen:* one set of HTML pages plus `translations.js` with the same keys for kk, ru and en.
*Alternative:* `/kk/`, `/ru/`, `/en/` folders with separate HTML files.
*Trade-offs:* one structure to maintain, no risk that the three versions drift apart, instant switching without reloading, and a simple key check finds missing translations. The cost: without JavaScript the visitor sees only English, and search engines index mostly the English text. For a personal course site with JavaScript-capable visitors this is acceptable; the no-JS case still shows complete English content.

**D-02: Contact form that opens the visitor's e-mail app (`mailto:`) instead of a PHP mail script.**
*Chosen:* client-side validation, then a `mailto:` link to my university address.
*Alternative:* a PHP script on InfinityFree, or a third-party form service.
*Trade-offs:* InfinityFree's free plan disables PHP `mail()`, and a third-party form service would add a tracker, a dependency and someone else's privacy policy. `mailto:` stores nothing, needs no secrets and cannot be abused to send spam from my host. The cost: a visitor without a configured e-mail app cannot send the message directly; the page then shows a fallback link and the address itself is visible on the page.

**D-03: Plain HTML/CSS/JS without a framework or CDN.**
*Chosen:* no build step, no dependencies at run time.
*Alternative:* Bootstrap or Tailwind from a CDN.
*Trade-offs:* the whole site is about 90 KB, works from any folder, has no third-party requests (simpler privacy statement and a strict Content-Security-Policy `default-src 'self'`) and nothing to update. The cost: I write the responsive CSS myself and there are no ready-made components.

**D-04: Language buttons always visible, outside the mobile menu.**
*Trade-off:* takes header space on a 375 px screen (the name is shown only as the "RZ" badge on narrow screens), but language switching never needs an extra tap, which fits the "switch language from every page without getting lost" requirement.

## Reused components

No third-party code, templates, icons, fonts or images are reused. The project structure comes from the course template `tsis01-template.zip`. Development and test tools (Playwright, Mermaid) are not part of the published site; they are listed with their licences in `LICENSES.md`.
