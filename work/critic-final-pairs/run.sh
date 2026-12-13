#!/bin/sh
set -eu
d=work/critic-final-pairs
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache" TSX_DISABLE_CACHE=1
node "$d/review.mjs" > "$d/.cache/review.log"
node "$d/sheets.mjs"
node "$d/controls.mjs" > "$d/.cache/draft.log"
ORIGINAL=1 node "$d/controls.mjs" 'kb|qr' > "$d/.cache/original.log"
node "$d/hand.mjs" > "$d/.cache/hand.log"
node --import tsx "$d/analyse.mjs" > "$d/.cache/analysis.log"
