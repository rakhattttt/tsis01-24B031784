#!/usr/bin/env bash
# Builds submission/01_Report.pdf and submission/03_AI_Evidence.pdf from the Markdown/CSV sources.
# Needs pandoc, python3 and node with playwright. Usage: bash tools/build_pdfs.sh
set -euo pipefail
R="$(cd "$(dirname "$0")/.." && pwd)"; cd "$R"
T="$(mktemp -d)"
python3 -I tools/assemble.py "$T"
for d in 01_Report 03_AI_Evidence; do
  pandoc "$T/$d.md" -s --resource-path="$R/docs:$R" --css="$R/tools/print.css" --embed-resources --metadata title-meta="$d" -o "$T/$d.html"
done
node tools/pdf.cjs "$T/01_Report.html" submission/01_Report.pdf "$T/03_AI_Evidence.html" submission/03_AI_Evidence.pdf
rm -rf "$T"; ls -la submission/*.pdf
