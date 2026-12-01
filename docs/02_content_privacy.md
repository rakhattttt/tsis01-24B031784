# Content, privacy and ethics

Every personal fact on the site comes from my own messages written on 1 December 2026. The AI was told not to invent facts (see `ai/exchange-02.md`), and the first generated version used visible `[placeholders]` instead.

## Content inventory (kk, ru, en)

All text lives in `src/js/translations.js`; each key exists in all three languages (checked by a script, 115 keys each). "Source" means where the fact comes from; "owner" is who holds the rights.

| Page / block (`data-section`) | Item | kk | ru | en | Source | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| Home / intro | Name, short introduction, interests | ✓ | ✓ | ✓ | my own text | me |
| Home / intro | Avatar `img/avatar.svg` (initials "RZ", no photo) | alt ✓ | alt ✓ | alt ✓ | drawn as SVG code in this repo | me |
| Home / plans | Study and career plans (game developer at a AAA studio) | ✓ | ✓ | ✓ | my own text | me |
| Education / education | KBTU, SITE, Information Systems, 3rd year; School No. 72 named after S. Nurmagambetov, Shymkent | ✓ | ✓ | ✓ | my own facts | me |
| Education / subjects | Six completed courses with one-line descriptions, no grades | ✓ | ✓ | ✓ | course names from my KBTU transcript; descriptions written by me from the course topics | me (course names: KBTU) |
| Activities / activities | Hobbies (philosophy, basketball, dombra and singing, games); honest note that I have no awards or clubs | ✓ | ✓ | ✓ | my own text | me |
| Activities / projects | This website; Smart Campus room booking checker (course assignments); game experiments in Unreal Engine | ✓ | ✓ | ✓ | my own work | me |
| Contact / contact | Form labels, hints, 7 validation messages, success text; LinkedIn link; KBTU e-mail | ✓ | ✓ | ✓ | my own text | me |
| Contact / privacy | Privacy statement (5 points) | ✓ | ✓ | ✓ | my own text | me |
| All pages | Navigation, buttons, page titles, meta descriptions, 404 text | ✓ | ✓ | ✓ | my own text | me |
| All pages | Favicon `img/favicon.svg` | — | — | — | drawn as SVG code in this repo | me |

No photographs, certificates, third-party icons, fonts or libraries are used (see `LICENSES.md`). The site uses the visitor's system font.

## Public / private / omitted

| Personal detail | Class | Reason |
| --- | --- | --- |
| Full name (Latin spelling) | public | needed to identify the site owner |
| University, school (faculty), major, year of study | public | required content, not sensitive |
| Previous school (number, name, city) | public | required content; I agreed to publish it |
| Completed course names | public | required content |
| Hobbies, plans | public | my choice |
| LinkedIn profile | public | professional contact I chose |
| KBTU e-mail address | public | contact method I chose for the form; a university address, not my personal one |
| Grades, scores, GPA, transcript screenshots | **omitted** | grades are forbidden by the brief; the screenshots I used to pick the courses stay outside the repository |
| Failed or retaken courses | **omitted** | not needed, part of the grade record |
| Student ID | **omitted from the site** | private identifier; it appears only in the submission form, `submission.json` and the repository name, where the course requires it |
| Phone number, home address, personal e-mail, date of birth | **omitted** | private; checked by automated test T-06 for phone patterns |
| Photos of me or other people | **omitted** | I chose an initials avatar; no photos of other people exist on the site |

## Permissions

The site contains no photographs, names or information about any other person, so no permission from others was needed. The Smart Campus project is described only by what it does; no teammates are named (it was individual coursework).

## Risk assessment: oversharing, copyright, false claims, bias, account security

| Risk | What could go wrong | What I did |
| --- | --- | --- |
| **Oversharing** | Grades, transcript or ID end up on the site or in git history | Classification above; transcripts never added to git; phone/ID patterns searched before release (`grep -rniE "24B0|\+7|gpa" src/` prints nothing) |
| **Copyright** | Reusing a template, photo, icon or font without a licence | Everything was written for this repository; `LICENSES.md` lists each item. No CDN or external asset |
| **False claims** | AI adds invented awards, clubs, links or skills | The prompt forbade invented facts; I replaced every placeholder with facts I gave myself. Because I have no awards or clubs, the site says so instead of inventing them. The "game experiments" card says only that I make small games in Unreal Engine, which is true |
| **Bias in generated text** | AI text with gendered Russian forms, stereotypes or over-praise ("passionate expert") | Russian text avoids gendered past-tense forms; I removed promotional adjectives; the tone is plain and factual |
| **Account security** | GitHub, InfinityFree or e-mail accounts taken over and the site defaced | Rules I follow: a unique password for each account and two-factor authentication on GitHub; hosting and FTP passwords never go into the repository, the report or the form; files are uploaded through the InfinityFree File Manager over HTTPS |
| **Spam** | Publishing an e-mail address attracts spam | The university address is used, not a personal one; it is shown only on the Contact page |

## Contact method

The Contact page has a form that checks the name, e-mail and message and then opens the visitor's own e-mail app with a message to my university address (`mailto:`). The page itself stores and sends nothing. There is also a link to my LinkedIn profile. No phone number, home address or personal e-mail is shown.
