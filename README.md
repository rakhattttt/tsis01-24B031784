# TSIS #01 personal website

A three-language (Kazakh, Russian, English) personal website, built with an AI-assisted ("vibe coding") workflow and documented from requirements to launch for the KBTU Software Engineering course, TSIS #01.

## Student

| | |
| --- | --- |
| Name | Rakhat Zhenisbek |
| Student ID | 24B031784 |
| Group | Tue, 13 - 16 |
| University | Kazakh-British Technical University (KBTU), SITE, Information Systems, 3rd year |

## Links

| | |
| --- | --- |
| Website (HTTPS) | https://r24b031784.xo.je |
| Repository | https://github.com/rakhattttt/tsis01-24B031784 |
| Release | tag `v1.0` |
| Vibe coding platform | Claude Code (Anthropic), see `ai/` |

## Scope

- Pages: Home (intro, plans), Education (education, subjects), Activities (activities, projects), Contact (contact form, professional links, privacy statement), 404.
- Languages: `kk`, `ru`, `en`, switchable on every page with the KK/RU/EN buttons; the choice is kept between pages and visits.
- Static site: HTML, CSS and vanilla JavaScript, no build step, no framework, no third-party scripts, no login.
- The contact form validates input and opens the visitor's own e-mail app; nothing is sent to a server.
- Requirements, design, tests, AI review, deployment and reflection are in `docs/`; AI exchanges are in `ai/`.

## How to run

```bash
# view the site locally
python3 -m http.server 8080 -d src        # open http://localhost:8080

# automated tests (Playwright, Chromium)
cd tests
npm install
npx playwright test                        # local copy of src/
BASE_URL=https://<site> npx playwright test   # deployed site
```

Deploy: upload the contents of `src/` (including the hidden `.htaccess`) into `htdocs/` of the InfinityFree account. See `docs/06_deployment.md`.

## Repository map

```
README.md          this file
AGENTS.md          instructions for AI agents: scope, commands, conventions, acceptance criteria
LICENSES.md        source, owner and licence of every item
submission.json    data for the submission form
src/               website files, uploaded as they are to htdocs/
tests/             Playwright test suite (T-01 ... T-16)
docs/              01-08 reports, requirements.csv, tests.csv, diagrams/, evidence/
ai/                exchange-01.md ... exchange-06.md: exact prompts and complete AI responses
submission/        01_Report.pdf, 02_Source.txt, 03_AI_Evidence.pdf, 04_Demo.txt, 05_presentation.pptx
```

> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.
