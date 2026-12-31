#!/usr/bin/env bash
# All tests. Usage (repository root, after pnpm install): bash tests/run-tests.sh
# Needs Node 22+, Java 21+ (Firebase emulators) and Playwright with Chromium. No Firebase account is used.
set -eu
cd "$(dirname "$0")/.."
export PLAYWRIGHT="${PLAYWRIGHT:-$(node -p "require.resolve('playwright')" 2>/dev/null || echo playwright)}"
echo "== typecheck, builds and model tests"
pnpm run typecheck & A=$!
pnpm run build > /dev/null & B=$!
VITE_EMULATOR=1 pnpm exec vite build --outDir dist-test > /dev/null & C=$!
node --test --test-reporter=spec tests/model.test.ts tests/solo-model.test.ts tests/prompt.test.ts tests/own-model.test.ts tests/paste-model.test.ts & D=$!
wait $A; wait $B; wait $C; wait $D
pnpm exec vite preview --outDir dist-test --host 127.0.0.1 --port 4190 --strictPort > /dev/null &
SERVE=$!
trap 'kill $SERVE 2>/dev/null || true' EXIT
echo "== rules, a whole game, solo practice and the board sizes, in the emulators (side by side)"
timeout 150 pnpm exec firebase emulators:exec --project demo-zil --only auth,database "node --test --test-force-exit --test-timeout=90000 --test-reporter=spec tests/rules.test.ts tests/game.test.ts tests/board.test.ts tests/solo.test.ts tests/teachers.test.ts tests/teams.test.ts tests/own.test.ts tests/paste.test.ts tests/fun.test.ts tests/pictures.test.ts tests/photo.test.ts tests/pwa.test.ts"
