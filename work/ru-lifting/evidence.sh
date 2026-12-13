#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-lifting
mkdir -p "$base/.cache"
export TMPDIR="$PWD/$base/.cache"
# Four legal phone games. Optionally reuse their depth masks after
# running the same four positions with QUICK=1.
for key in reply edge centre far
do
  flags=()
  if [[ "$key" == edge ]]; then flags+=(PHOTO=1); fi
  if [[ -n "${REUSE:-}" ]]; then flags+=(SHOTS=1); fi
  env "${flags[@]}" MARKS=.315,.5,.532,.787,.906 GAME="$key" node "$base/live.mjs" | tee "$base/.cache/live-$key.log"
done
GAME=far DESKTOP=1 WIDE=1 MARKS=.5,.787 node "$base/live.mjs" | tee "$base/.cache/live-desktop.log"
GAME=centre STYLE=festival DETAIL=1 QUICK=1 node "$base/live.mjs" | tee "$base/.cache/live-detail.log"
GAME=edge FAST=1 QUICK=1 node "$base/live.mjs" | tee "$base/.cache/live-fast.log"
for row in 0 1 2 3 4
do
  GAME=reply STYLE=modern LINE="$row" MARKS=.315,.5,.906 SHOTS=1 node "$base/live.mjs" | tee "$base/.cache/line-$row.log"
done
node "$base/visibility.mjs" | tee "$base/.cache/visibility.log"
