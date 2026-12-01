---
id: 1
date: 2026-12-01
tool: Claude Code (claude.ai cloud session), general-purpose sub-agent
model: Claude Opus 5.5 (claude-opus-5-5)
stage: planning
---
## Prompt summary

Gave the assignment brief, the grader's markers, my constraints (plain HTML/CSS/JS, InfinityFree, deadline) and asked for audience, goals, scope, risks, exclusions, a requirements.csv draft (FR, NFR, US, AC) and a two-iteration backlog. No code.

## Exact prompt

````text
You are helping me (Rakhat Zhenisbek, KBTU student, Software Engineering course, group Tuesday 13:00) plan TSIS #01: a vibe-coded personal website. Do not write any website code yet. Planning only.

Context (from the assignment brief):
- Static personal website hosted on InfinityFree (free subdomain, HTTPS, PHP available but PHP mail() is disabled on the free plan, no paid services).
- Must support Kazakh, Russian and English, desktop and mobile.
- Required content: home with short intro and clear language selector; education (KBTU, major, previous high school); completed subjects / learning portfolio; hobbies, achievements, extracurricular activities; projects or evidence of skills (links only when safe); future plans; contact or professional links + short privacy statement; accessible navigation, meaningful page titles, alt text, responsive layout.
- Do not publish private identifiers, home address, phone number, grades or documents. Authentication is optional; I will NOT implement login.
- Automated grader markers: language buttons data-testid="lang-kk|lang-ru|lang-en" on every main page (mobile menu button data-testid="menu" if used); switching language changes <html lang>; content blocks marked data-section = intro, education, subjects, activities, projects, plans, contact, privacy; meta charset utf-8, viewport meta, meaningful <title>; every image has alt; no horizontal scroll at 375 px; HTTPS only, no broken links, no http:// assets.
- Repository: public GitHub repo tsis01-24B031784 from the course template (README.md, AGENTS.md, LICENSES.md, submission.json, src/, docs/, ai/, submission/).

Constraints from me: plain HTML/CSS/vanilla JS, no build step, no framework, no external CDN at runtime; deadline is 2 December 2026; I work alone.

Task: produce
1. Target audience (2-3 groups), user goals, scope, constraints, risks (with mitigation) and exclusions, each as short bullet lists.
2. requirements.csv rows in EXACTLY this format: header `id,type,parent,text,priority,iteration`; at least 8 FR (FR-01..), 6 NFR (NFR-01..) covering responsiveness, usability, accessibility, privacy, security, performance and maintainability; at least 6 user stories (US-01.., parent = an FR id) and for each US at least one acceptance criterion (AC-01.., parent = US id) written as "Given ..., When ..., Then ..."; priority high/medium/low; iteration 1 or 2. Quote any text containing commas.
3. A prioritized backlog split into iteration 1 (MVP) and iteration 2 (polish), max 12 items.
Keep the answer under 1200 words. Do not invent personal facts about me.

(Answer directly in your final message. Do not use any tools.)
````

## Complete response

````markdown
TSIS #01 plan: the deadline is tomorrow, so ship the MVP first. Today is 1 December 2026 and the deadline is 2 December. Iteration 1 needs to be deployed today. Iteration 2 is polish that can be dropped if time runs out. Anything personal is left as a placeholder in [brackets] for you to fill in.

## 1. Planning

**Target audience**
- Course instructors, teaching assistants and the automated grader
- Recruiters and internship mentors
- Fellow students and teammates for clubs or hackathons

**User goals**
- Read the site in Kazakh, Russian or English and switch language at once
- See education, subjects, projects and skills quickly
- Find professional links without seeing any private data
- Use the site comfortably on a phone, on a desktop, by keyboard or with a screen reader

**Scope**
- One static page, `src/index.html`, with anchored sections for the 8 `data-section` blocks. It has one CSS file and one JS file.
- Translations live in one local JS dictionary, using `data-i18n` keys. Switching language also updates `<html lang>` and `<title>`.
- The contact section has links only: [GitHub], [LinkedIn] and possibly a university email if you decide to show one.
- The site is deployed to an InfinityFree subdomain over HTTPS. The repository docs are kept up to date: README.md, LICENSES.md, submission.json and the AI log in `ai/`.

**Constraints**
- Plain HTML, CSS and vanilla JS. No build step, no framework, no CDN at runtime; use system fonts or fonts stored in the repo.
- InfinityFree free plan: static hosting, and PHP `mail()` is disabled.
- You work alone and the deadline is 2 December 2026.
- The grader's markers (`data-testid`, `data-section`, meta tags) must match exactly.

**Risks and mitigation**
- **Too little time:** deploy the MVP today and do polish only after it is live.
- **A grader marker is missing or misspelled:** keep a marker checklist and search the files for `data-testid` and `data-section` before submitting.
- **Private data leaks** (student ID, grades, photo metadata such as GPS location): do a privacy review, strip image metadata, and publish no documents or screenshots.
- **Mixed content or broken links:** use only relative or `https://` URLs, search the files for `http://`, check the browser console, and run a link check.
- **HTTPS certificate or hosting delays on InfinityFree:** create the account and turn on HTTPS today.
- **Poor Kazakh or Russian text:** write the text yourself, have a native speaker check it, and avoid raw machine translation.
- **Overflow at 375 px:** write mobile-first CSS with `max-width:100%` on images and wrapping for long words, and test in the browser's device mode.
- **Mistakes in AI-generated code:** review every change, log prompts in `ai/`, and record asset licences in LICENSES.md.

**Exclusions**
- Login or authentication, a backend, a database
- A contact form or sending email
- Analytics, trackers, third-party embeds
- Grades, transcripts, ID numbers, phone number, home address
- A CMS or blog

## 2. requirements.csv

```csv
id,type,parent,text,priority,iteration
FR-01,FR,,"Home section shows a short intro and a clearly visible language selector (kk, ru, en)",high,1
FR-02,FR,,"Language buttons with data-testid lang-kk, lang-ru and lang-en appear on every main page and translate all visible text",high,1
FR-03,FR,,Switching language updates the html lang attribute and the page title,high,1
FR-04,FR,,"Education section shows KBTU, the major and the previous high school",high,1
FR-05,FR,,Subjects section lists completed subjects as a learning portfolio,high,1
FR-06,FR,,"Activities section shows hobbies, achievements and extracurricular activities",medium,1
FR-07,FR,,Projects section shows projects or evidence of skills with safe HTTPS links only,high,1
FR-08,FR,,Plans section describes future plans,medium,1
FR-09,FR,,Contact section lists professional links and a short privacy statement,high,1
FR-10,FR,,"Each content block is marked with data-section: intro, education, subjects, activities, projects, plans, contact or privacy",high,1
FR-11,FR,,Selected language is remembered between visits,low,2
FR-12,FR,,"On small screens a menu button with data-testid menu opens and closes the navigation",medium,2
NFR-01,NFR,,Layout works from 375 px to desktop width with no horizontal scroll,high,1
NFR-02,NFR,,Any section is reachable in one click or tap and the language selector is visible without scrolling,medium,1
NFR-03,NFR,,"Every image has alt text, headings are in order, controls work by keyboard with a visible focus outline and contrast meets WCAG 2.1 AA",high,1
NFR-04,NFR,,"No phone number, home address, private identifiers, grades or documents are published and image metadata is removed",high,1
NFR-05,NFR,,"Site is served over HTTPS only, with no http:// assets, no third-party scripts and rel=noopener on external links",high,1
NFR-06,NFR,,"Total page weight is under 500 KB, images are compressed and lazy-loaded and the mobile Lighthouse performance score is at least 90",medium,2
NFR-07,NFR,,Code is plain HTML/CSS/vanilla JS with no build step and all translations are in one dictionary file,medium,1
NFR-08,NFR,,"Every page declares meta charset utf-8, a viewport meta tag and a meaningful title",high,1
US-01,US,FR-02,"As a Russian-speaking visitor, I want to switch the site to Russian so that I can read it comfortably",high,1
US-02,US,FR-04,"As an instructor, I want to see the student's university, major and school quickly so that I can check the education requirement",high,1
US-03,US,FR-07,"As a recruiter, I want to open project links so that I can judge real skills",high,1
US-04,US,FR-09,"As a recruiter, I want professional contact links so that I can reach the owner without a contact form",high,1
US-05,US,FR-12,"As a mobile visitor, I want a compact menu so that I can navigate on a 375 px screen",medium,2
US-06,US,FR-11,"As a returning visitor, I want my language choice remembered so that I do not have to pick it again",low,2
AC-01,AC,US-01,"Given the page is open in English, When I click lang-ru, Then all text is in Russian and html lang is ru",high,1
AC-02,AC,US-01,"Given any language is active, When I switch language, Then the document title changes to the matching translation",high,1
AC-03,AC,US-02,"Given the home page, When I choose Education in the navigation, Then the education section shows KBTU, the major and the previous high school",high,1
AC-04,AC,US-03,"Given the projects section, When I click a project link, Then a working HTTPS page opens in a new tab",high,1
AC-05,AC,US-04,"Given the contact section, When I read it, Then I see professional links and a privacy statement, but no phone number or address",high,1
AC-06,AC,US-05,"Given a 375 px viewport, When I tap the menu button, Then the navigation opens, aria-expanded is true and there is no horizontal scroll",medium,2
AC-07,AC,US-06,"Given I chose Kazakh earlier, When I reload the page, Then it opens in Kazakh with html lang kk",low,2
```

The CSV has 12 functional requirements, 8 non-functional requirements, 6 user stories and 7 acceptance criteria. The non-functional rows cover each required quality: responsiveness (NFR-01), usability (NFR-02), accessibility (NFR-03), privacy (NFR-04), security (NFR-05), performance (NFR-06) and maintainability (NFR-07).

## 3. Prioritized backlog

**Iteration 1 (MVP, deploy today)**
1. Page skeleton in `src/index.html`: meta charset, viewport, title, semantic landmarks and a skip link (NFR-08, NFR-03)
2. The 8 `data-section` blocks filled with your real content in English (FR-01, FR-04 to FR-10)
3. kk/ru/en dictionary and a switcher that updates the text, `<html lang>` and `<title>` (FR-02, FR-03, NFR-07)
4. Language buttons with `data-testid="lang-kk|lang-ru|lang-en"` in the header (FR-02, NFR-02)
5. Mobile-first responsive CSS, checked at 375 px (NFR-01)
6. Privacy review, the privacy statement, and stripping metadata from images (NFR-04, FR-09)
7. Deploy to InfinityFree with HTTPS forced, then fill in submission.json and the README (NFR-05)

**Iteration 2 (polish)**
8. Mobile menu button with `data-testid="menu"` and `aria-expanded` (FR-12)
9. Remember the language in localStorage, with a safe fallback if storage is blocked (FR-11)
10. Accessibility pass: contrast, focus outline, alt text, keyboard-only test (NFR-03)
11. Performance pass: compress images, lazy-load them, run Lighthouse (NFR-06)
12. Final checks: link check, search for `http://`, grader marker checklist, AI log in `ai/`, update LICENSES.md
````

## Output used

- Audience groups, user goals, constraints, most risks and exclusions became the base of `docs/01_requirements.md`.
- FR-01 to FR-12 and NFR-01 to NFR-08 were kept as a starting point; I reworded and extended them in `docs/requirements.csv`.
- The two-iteration backlog structure (MVP, then polish).

## Problems found

- Proposed a **single page**; I need several main pages so that navigation and keeping the language between pages are real, testable requirements.
- Excluded **any contact form**, but the brief asks for translated validation messages and form tests.
- Only **7 acceptance criteria**; keyboard use and the 404 page were not covered.
- Page weight limit of 500 KB is too loose for a text-only site.
- Said the deadline is 2 December; the real deadline is 6 December (2 December is my own target).

## Changes made

- Four main pages plus a 404 page (FR-11, FR-13, AC-08, AC-10).
- Contact form that validates and opens the e-mail app with `mailto:` (FR-09, AC-05, AC-06); this is decision D-02 in `docs/03_design.md`.
- 10 ACs and a new user story US-07 for keyboard users.
- Performance target changed to 200 KB per page.
- Recorded in the section "What I changed from the AI draft" of `docs/01_requirements.md`.

## Verification sources

- Lesson 14 TSIS 01 slides (task T1: at least 8 FR, 6 NFR, 6 US with Given/When/Then) and the TSIS #01 Submission Guide (CSV format, markers).
- InfinityFree free plan limits (PHP `mail()` disabled) as stated in my prompt.
- Count check: `python3 -c` over `docs/requirements.csv` gives FR 13, NFR 8, US 7, AC 10.
- Commit `b130975` (requirements, diagrams, AGENTS.md).
