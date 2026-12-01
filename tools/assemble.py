"""Joins docs/*.md, the CSV tables and ai/*.md into two Markdown files for the PDFs.
The PDFs therefore say exactly what the working sources say."""
import csv, glob, os, re, sys
out = sys.argv[1]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p): return open(os.path.join(R, p), encoding="utf-8").read()
def demote(md):  # every heading one level down, so each doc's H1 becomes a chapter H1 after the title
    return md
def csv_table(p, cols=None):
    rows = list(csv.DictReader(open(os.path.join(R, p), encoding="utf-8")))
    cols = cols or list(rows[0].keys())
    s = "| " + " | ".join(cols) + " |\n|" + "---|" * len(cols) + "\n"
    for r in rows: s += "| " + " | ".join((r[c] or "").replace("|", "\\|").replace("\n", " ") for c in cols) + " |\n"
    return s
head = """---
title: "TSIS #01: Vibe-Coded Personal Website"
subtitle: "Software Engineering, KBTU, Fall 2026"
---

| | |
|---|---|
| **Student** | Rakhat Zhenisbek |
| **Student ID** | 24B031784 |
| **Group** | Tue, 13 - 16 |
| **Website** | SITE_URL |
| **Repository** | https://github.com/rakhattttt/tsis01-24B031784 (release tag `v1.0`) |
| **Vibe coding platform** | Claude Code (Anthropic), model Claude Opus 5.5 |

"""
site = ""
try:
    import json; site = json.load(open(os.path.join(R, "submission.json"), encoding="utf-8"))["site_url"]
except Exception: pass
head = head.replace("SITE_URL", site or "see submission/04_Demo.txt")
parts = [head]
for f in sorted(glob.glob(os.path.join(R, "docs", "0*.md"))):
    md = rd(os.path.relpath(f, R))
    parts.append(md.strip() + "\n")
    if os.path.basename(f).startswith("01_"):
        parts.append("\n## Appendix: requirements.csv\n\n" + csv_table("docs/requirements.csv") + "\n")
    if os.path.basename(f).startswith("04_"):
        parts.append("\n## Appendix: tests.csv\n\n" + csv_table("docs/tests.csv", ["test_id","ac_id","category","steps","expected","actual","result","date","evidence","fix"]) + "\n")
open(os.path.join(out, "01_Report.md"), "w", encoding="utf-8").write("\n\n".join(parts))
ai = [head.replace("TSIS #01: Vibe-Coded Personal Website", "TSIS #01: AI Evidence"),
      "# How this evidence was produced\n\nAll exchanges below are real. Each prompt was written by me and sent to a Claude Code sub-agent (Anthropic, model Claude Opus 5.5) running in a claude.ai cloud session with access to the repository. The \"Exact prompt\" is the text that was sent, the \"Complete response\" is the agent's full final answer, unedited. My evaluation follows each response. The agentic review and my decisions on it are summarised at the end (from `docs/05_ai_review.md`).\n"]
for f in sorted(glob.glob(os.path.join(R, "ai", "exchange-*.md"))):
    md = rd(os.path.relpath(f, R))
    m = re.match(r"---\n(.*?)\n---\n", md, re.S); meta = dict(l.split(": ", 1) for l in m.group(1).splitlines() if ": " in l)
    body = md[m.end():]
    body = re.sub(r"^## ", "## ", body, flags=re.M)
    ai.append(f"# Exchange {meta['id']}: {meta['stage']}\n\n| Date | Tool | Model | Stage |\n|---|---|---|---|\n| {meta.get('date','')} | {meta.get('tool','')} | {meta.get('model','')} | {meta['stage']} |\n\n" + body.strip() + "\n")
ai.append(rd("docs/05_ai_review.md").strip() + "\n")
open(os.path.join(out, "03_AI_Evidence.md"), "w", encoding="utf-8").write("\n\n".join(ai))
print("assembled")
