# AI workflow and agentic review

## Workflow

I used Claude Code (Anthropic, model Claude Opus 5.5) as the vibe coding platform, in a claude.ai cloud session that had the repository checked out. For each stage I wrote one focused prompt and sent it to a separate sub-agent, so that each exchange has an exact prompt and a complete, unedited response. All six exchanges are in `ai/exchange-01.md` to `ai/exchange-06.md`:

| # | Stage | What the agent did | Commit |
| --- | --- | --- | --- |
| 1 | planning | audience, risks, requirements and backlog draft | `b130975` |
| 2 | implementation | first version of the whole site from my requirements and design | `ba1cdef` |
| 3 | testing | Playwright suite T-01 to T-15 | `9deb26e` |
| 4 | debugging | root cause of a test that could not fail; T-16 and T-03 without JavaScript | `2a2d212` |
| 5 | refactoring | CSS split into token sections, pixel game theme | `e083427` |
| 6 | review | read-only review against requirements, security, accessibility, maintainability | `c9ee8ba` (fixes) |

Between the exchanges I did the parts that must be mine: all personal content and its translations, choosing what is public, checking every AI claim, and deciding which suggestions to accept.

## Context given to the agent

I used context engineering instead of short prompts. Every implementation-related prompt pointed the agent to the same files first:

- `AGENTS.md`: scope, commands, conventions, the exact grader markers and the acceptance criteria;
- `docs/requirements.csv`: FR, NFR, US and AC with IDs;
- `docs/03_design.md` and `docs/diagrams/*.mmd`: architecture, language switching, decisions;
- the repository map (which folder holds what) and the exact files the agent may change;
- constraints: no framework, CDN, inline scripts or `data:` URIs (CSP), no invented personal facts, do not run git, do not run `playwright install`.

The review prompt (exchange 6) asked for a read-only review in four areas, at most 12 findings with file:line, evidence and a "confirmed/possible" mark, and told the agent not to report style preferences.

## Review findings

The agent reported 11 findings (F-01 to F-11, full text in `ai/exchange-06.md`). I checked each one myself before deciding. "Corrected" means I agreed with the problem but solved it differently from the suggestion.

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | F-01: move `<nav>` after the menu button so Tab goes from the opened mobile menu into its links | accepted | Reproduced: at 375 px Tab went from the menu button to the footer. Breaks keyboard use (AC-09, WCAG 2.4.3) | `c9ee8ba`; all 5 pages + `style.css` order rules; new test T-17 fails on the old code (`docs/evidence/tests/regression_T17_T04_before_fix.txt`) and passes now |
| R-02 | F-02: projects need at least one HTTPS evidence link; T-04 must not pass on an empty list | accepted | Confirmed: `grep -c "https://" src/activities.html` gave 0. FR-07 asks for safe links | `c9ee8ba`; GitHub source link on the website card in kk/ru/en; T-04 asserts ≥ 1 link and fails on the old code |
| R-03 | F-06: serve the site locally with the `.htaccess` CSP and 404 page; check CSP content | accepted | Local runs could not catch a CSP that breaks the site, and AC-10 was never tested locally | `c9ee8ba`; `tests/serve.py`; T-10 now runs locally (4 skipped instead of 5); T-15 checks `default-src 'self'` and `object-src 'none'` |
| R-04 | F-09: the 404 page marks Home as the current page | accepted | Confirmed in the code (`fileName` returns `index.html` for folder URLs). Misleading for screen readers | `c9ee8ba`; `404.html` has `data-page="404"`, `main.js` skips highlighting there |
| R-05 | F-11: fill `submission.json` and the README URL before tagging v1.0 | accepted | Needed for the submission form | `submission.json`, `README.md` in the release commit |
| R-06 | F-03: check the host for the anti-bot cookie, then reword the privacy statement only if it appears | corrected | The statement must be true before deployment too. I reworded it now so it is correct in both cases ("the site itself uses no cookies; the free host may set one technical cookie") instead of waiting | `c9ee8ba`; key `privacy.tracking` in kk/ru/en, `03_design.md` storage section; cookie check on the host in `06_deployment.md` |
| R-07 | F-10: put the full header/footer markup in AGENTS.md and drop the `.is-active` class | corrected | Updating the out-of-date file list in `03_design.md` (pixel SVGs, easter eggs, nav order) is the useful part. Copying 35 lines of markup into AGENTS.md would create a third copy to keep in sync; `.is-active` is harmless | `c9ee8ba`; `docs/03_design.md` |
| R-08 | F-05: the recipient `r_zhenigsbek@kbtu.kz` looks like a typo of "Zhenisbek" | rejected | Not a typo: the university created my address with this spelling in the first year. I confirmed it myself (thread message, 1 December 2026, 15:14). Changing it would break the contact form | `src/contact.html`; T-06 expects this exact address |
| R-09 | F-08: if the `mailto:` link is longer than 2000 characters, copy the message to the clipboard | rejected | The address is shown as plain text on the same page, so a visitor whose mail app cuts a very long link can still write directly. Clipboard access adds complexity and a permission prompt for a rare case. Recorded as a known limitation | `docs/06_deployment.md` hosting limitations; `submission.json` known_limitations |
| R-10 | F-04: add a `<meta>` CSP fallback in every page | rejected | The `.htaccess` header is checked on the real host by T-15. A second copy of the policy in 5 pages would have to be kept identical by hand | T-15 result in `06_deployment.md` |
| R-11 | F-07: blocking `boot.js` to avoid layout shift before JavaScript runs | rejected for v1.0 | Lighthouse on the hosted site decides whether it is needed; adding a render-blocking script without a measured problem would itself cost performance | Lighthouse result in `04_testing.md` |

Summary: 5 accepted, 2 corrected, 4 rejected.

## What I learned from the review

The agent was most useful where it actually ran something (the keyboard probe for F-01, the measured 5,864-character mailto link). Its weakest finding (F-05) came from pattern-matching a name without knowing the real address, which is exactly the kind of claim I must verify before acting on it.
