#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/../.."
out=work/critic-dialogue
node --import tsx "$out/read.mjs" --draft > "$out/limits.log"
with_edits=(node --import tsx --import "./$out/overlay.mjs")
if [[ ${1:-} == "--current" ]]; then with_edits=(node --import tsx); fi
REVIEW_EXPECT=1 "${with_edits[@]}" "$out/read.mjs" --verify > "$out/translated.log"
"${with_edits[@]}" "$out/timing.mjs" > "$out/revised-timing.log"
"${with_edits[@]}" --test --experimental-test-isolation=none work/{ru-{after-dark,captures,chorus,club,couriers,finales,live,serials,street,trios,variants,personal-court},russian-comedy}/*.test.ts > "$out/draft-tests.log" 2>&1
tail -9 "$out/draft-tests.log"
