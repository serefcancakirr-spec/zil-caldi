#!/usr/bin/env bash
# Usage: bash scripts/import-questions.sh <folder of the ai-exam-survival repository>
set -eu
SITE="$(cd "$1" && pwd)"; ROOT="$(cd "$(dirname "$0")/.." && pwd)"; TMP="$(mktemp -d)"
ESBUILD="$(find "$ROOT/node_modules/.pnpm" -path '*esbuild@0.2*/node_modules/esbuild/bin/esbuild' | head -1)"
SRC="$SITE/artifacts/ai-exam-survival/src"
"$ESBUILD" "$ROOT/scripts/import-questions.ts" --bundle --platform=node --format=cjs --alias:@site="$SRC/pages" --alias:@i18n="$SRC/i18n" --alias:@="$SRC" --outfile="$TMP/import.cjs" --log-level=error
SITE_DATA="$SITE/tests/data" OWN_DIR="$ROOT/scripts/own" OUT_DIR="$ROOT/src/questions" node "$TMP/import.cjs"
rm -r "$TMP"
