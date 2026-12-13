#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-flatpack
mkdir -p "$base/.cache"
export TMPDIR="$PWD/$base/.cache"
# The same exercise is checked on a file, a near-edge rank and a long
# approach. Keep the photographs on the white recapture as full screens.
for key in reply edge centre far
do
  flags=()
  case "$key" in
    edge) flags=(PHOTO=1);;
    far) flags=(DESKTOP=1 WIDE=1);;
  esac
  env "${flags[@]}" GAME="$key" node "$base/live.mjs" | tee "$base/.cache/live-$key.log"
done
GAME=centre STYLE=festival DETAIL=1 QUICK=1 node "$base/live.mjs" | tee "$base/.cache/live-detail.log"
GAME=edge FAST=1 QUICK=1 node "$base/live.mjs" | tee "$base/.cache/live-fast.log"
for row in 0 1 2 3
do
  GAME=reply STYLE=modern LINE="$row" MARKS=.332,.657,.867 SHOTS=1 node "$base/live.mjs" | tee "$base/.cache/line-$row.log"
done
