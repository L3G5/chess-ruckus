#!/bin/sh
set -eu
root=work/critic-full-cast
mkdir -p "$root/screens" "$root/.cache"
export TMPDIR="$PWD/$root/.cache"
export TSX_DISABLE_CACHE=1
node --import tsx "$root/frequency.mjs" > "$root/.cache/frequency.log"
node --import tsx "$root/cues.mjs"
node "$root/review.mjs" > "$root/.cache/log"
LATE=1 node "$root/review.mjs" > "$root/.cache/late.log"
node "$root/sheets.mjs"
node "$root/further.mjs"
