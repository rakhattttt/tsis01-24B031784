# Requirements baseline

Student: Rakhat Zhenisbek (KBTU, group Tue, 13 - 16). Written on 1 December 2026, before any website code was generated. The first draft came from AI exchange 1 (`ai/exchange-01.md`); the final list is mine and differs from the draft as explained at the end of this file. The machine-readable list is [`requirements.csv`](requirements.csv).

## Target audience

- **Teachers and graders** of the Software Engineering course, who check the required content and the automated markers.
- **Recruiters and internship mentors**, especially from game studios, who want a short, honest picture of my studies, skills and plans.
- **Fellow students and teammates**, who want to contact me for team projects.

Visitors read Kazakh, Russian or English and use both phones and laptops.

## User goals

- Read the whole site in Kazakh, Russian or English and switch at any moment without getting lost.
- Find education (KBTU, major, previous school) and completed subjects quickly.
- See what I do outside class and what I have built.
- Contact me without seeing private data such as a phone number or address.
- Use the site on a 375 px phone, with a keyboard only, or with a screen reader.

## Scope

- Static website of 4 main pages plus a 404 page: Home (intro, plans), Education (education, subjects), Activities (activities, projects), Contact (contact form, professional links, privacy statement).
- Three languages (kk, ru, en) through one translation dictionary; the language choice is kept between pages and visits.
- A contact form that validates input and opens the visitor's own e-mail app (`mailto:`). Nothing is sent to a server.
- Deployment to a free InfinityFree subdomain over HTTPS; source in a public GitHub repository `tsis01-24B031784`.

## Constraints

- Plain HTML, CSS and vanilla JavaScript; no build step, framework, CDN or paid service.
- InfinityFree free plan: static files plus PHP, but PHP `mail()` is disabled, so a server-side contact form is not possible.
- Individual work; target date 2 December 2026 (official deadline 6 December 2026, 23:59 UTC+5).
- Public repository: no secrets, test logins, grades or private documents, including in the git history.
- The grader's markers (`data-testid="lang-kk|lang-ru|lang-en"`, `data-testid="menu"`, `data-section` values) must match exactly.

## Risks

| ID | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| RK-01 | Private data published (grades, ID, phone, transcript screenshots) | Medium | High | Privacy classification in `02_content_privacy.md`; automated check T-06 for phone patterns; transcript screenshots never copied into the repository |
| RK-02 | Wrong or machine-like Kazakh/Russian text | Medium | Medium | I review every string; consistent glossary; manual test by a second person |
| RK-03 | A grader marker missing or renamed | Low | High | Markers listed in AGENTS.md; automated tests T-02, T-07, T-13 |
| RK-04 | Mixed content or broken links on the hosted site | Medium | High | Only relative or `https://` URLs; tests T-11 and T-15 run against the public URL |
| RK-05 | AI invents facts (awards, clubs, links) | High | High | Prompt forbids invented facts; every fact traced to my own message in `02_content_privacy.md` |
| RK-06 | InfinityFree delays (SSL certificate, DNS) | Medium | Medium | Create the account early; keep the local version and the repository as backup |
| RK-07 | Not enough time | Medium | High | MVP in iteration 1, polish in iteration 2 |

## Exclusions

- Login or any authentication (no private area is needed, so a cosmetic login would add risk without value).
- Server code, database, analytics, cookies, third-party scripts or embeds.
- Grades, GPA, transcript, student ID, phone number, home address, personal documents and photos.
- A blog or CMS.

## Backlog and iterations

| # | Backlog item | Requirements | Priority | Iteration | Status |
| --- | --- | --- | --- | --- | --- |
| B-01 | Page skeletons with semantic HTML, meta tags, skip link | NFR-03, NFR-08 | high | 1 | done |
| B-02 | Language dictionary and switcher (kk/ru/en), `<html lang>`, titles | FR-02, FR-03, NFR-07 | high | 1 | done |
| B-03 | Real content: education, subjects, activities, projects, plans | FR-01, FR-04 to FR-08 | high | 1 | done |
| B-04 | Contact page: form with validation, LinkedIn, privacy statement | FR-09, NFR-04 | high | 1 | done |
| B-05 | Mobile-first CSS, no horizontal scroll at 375 px | NFR-01 | high | 1 | done |
| B-06 | Mobile menu with `data-testid="menu"` | FR-12 | medium | 2 | done |
| B-07 | Language kept between pages and visits | FR-11 | medium | 2 | done |
| B-08 | 404 page, `.htaccess` (HTTPS redirect, security headers) | FR-13, NFR-05 | medium | 2 | done |
| B-09 | Automated test suite (Playwright) and fixes from it | all AC | high | 2 | done |
| B-10 | Agentic code review and fixes | NFR-03, NFR-05, NFR-07 | high | 2 | done |
| B-11 | Deploy to InfinityFree, test the public URL | NFR-05 | high | 2 | see `06_deployment.md` |
| B-12 | Manual test with another person, final release v1.0 | all AC | high | 2 | see `04_testing.md` |

**Iteration 1 (1 December 2026, MVP):** B-01 to B-05. The AI generated the first version (exchange 2) with placeholders instead of personal facts; I then wrote the real content in three languages.
**Iteration 2 (1 to 2 December 2026, quality and launch):** B-06 to B-12. B-06 to B-08 were already in the first generated version and were verified in this iteration.

Changes after supervision checkpoints are recorded in [`08_checkpoints.md`](08_checkpoints.md).

## What I changed from the AI draft (exchange 1)

- **One page → four pages.** The draft proposed a single page. I chose four pages so that navigation, "switch language on every main page" and keeping the language between pages are real requirements that can be tested (FR-11, AC-08).
- **No contact form → contact form with `mailto:`.** The draft excluded a form. The brief asks for translated validation messages and form tests, so I added a form that validates input but sends nothing to a server (FR-09, AC-05, AC-06).
- **More acceptance criteria.** The draft had 7 ACs; I wrote 10 so that keyboard use (AC-09), the 404 page (AC-10) and both form paths are covered.
- **Performance target.** The draft's limit of 500 KB per page was loose for a text site; I set 200 KB per page.
