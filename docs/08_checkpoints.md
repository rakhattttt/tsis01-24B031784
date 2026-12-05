# Supervision checkpoints

The course defines five teacher supervision checkpoints. This file records only what really happened. Where a checkpoint was not held with the teacher, it says so, and the self-review I did at that stage is listed instead so that the evidence still shows what was ready.

None of the five checkpoints was held with the teacher: the teacher did not see or comment on this project before submission. The notes below are my own self-review at each stage, not teacher feedback.

| # | Checkpoint | Held with the teacher? | Stage reached | What was ready (evidence) |
| --- | --- | --- | --- | --- |
| 01 | Requirements approval | No, not held | 2026-12-01 | `01_requirements.md`, `requirements.csv` (13 FR, 8 NFR, 7 US, 10 AC), backlog, public/private classification; commit `b130975` |
| 02 | Design approval | No, not held | 2026-12-01 | sitemap, desktop and mobile wireframes, sequence and component diagrams, `03_design.md`; commit `b130975` / `92a0c57` |
| 03 | Prototype review | No, not held | 2026-12-01 | first generated version (`docs/evidence/first_output/`), repository structure, risks RK-01 to RK-07; commit `ba1cdef` |
| 04 | Quality review | No, not held | 2026-12-01 | traceability (`tests.csv`), test runs, agentic review (`05_ai_review.md`) and fixes |
| 05 | Launch review | No, not held | 2026-12-05 | public URL, hosted test run, reflection, demo |

## 01 Requirements

Self-review: every AC has the Given/When/Then form and a test ID; personal data classified before any content was written. Changes made at this stage: four pages instead of one, contact form added, more ACs (see "What I changed from the AI draft" in `01_requirements.md`).

## 02 Design

Self-review: the language buttons stay outside the mobile menu so switching never needs an extra tap (decision D-04); `mailto:` chosen because PHP mail is disabled on the free host (D-02).

## 03 Prototype

Self-review of the first generated version: all personal facts were placeholders, recipient was `name@example.com`; I replaced them with my own content. A pixel-art game theme was added in iteration 2 at my request, because it fits my plan to become a game developer.

## 04 Quality

Self-review: automated suite 29 passed and 5 skipped locally; the skipped tests need the hosted site and were run after deployment. Test gap found and fixed (exchange 4). Agentic review findings and my decisions are in `05_ai_review.md`.

## 05 Launch

See `06_deployment.md` for the public URL, the hosted test run and the screenshots, and `07_reflection.md` for the reflection.
