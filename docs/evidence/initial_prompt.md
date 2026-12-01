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
