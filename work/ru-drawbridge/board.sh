#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-drawbridge
mkdir -p "$base/.cache" "$base/screens"
export TMPDIR="$PWD/$base/.cache"
GAME=bridge-d5 node "$base/live.mjs" | tee "$base/.cache/board-d5.log"
GAME=bridge-h6 ROW=.31 PHOTO=1 node "$base/live.mjs" | tee "$base/.cache/board-h6.log"
GAME=dense-nr ROW=1.32 WIDE=1 node "$base/live.mjs" | tee "$base/.cache/board-b4.log"
GAME=bridge-a3 DESKTOP=1 ROW=2.36 node "$base/live.mjs" | tee "$base/.cache/board-a3.log"
