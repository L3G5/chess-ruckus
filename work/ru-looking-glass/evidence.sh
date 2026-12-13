#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-looking-glass
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
if [[ -z "${LIVE_ONLY:-}" ]]; then
  FILM=1 bash "$d/gallery.sh"
  node --import tsx "$d/scored.mjs" | tee "$d/.cache/mix.log"
fi
MARKS=.216,.329,.404,.466,.517,.571,.625,.659,.797,.911 node "$d/live.mjs" | tee "$d/.cache/phone.log"
GAME=edge PHOTO=1 MARKS=.329,.466,.571,.659 node "$d/live.mjs" | tee "$d/.cache/edge.log"
GAME=far WIDE=1 PHOTO=1 MARKS=.466,.571,.659 node "$d/live.mjs" | tee "$d/.cache/far.log"
GAME=diagonal QUICK=1 node "$d/live.mjs" | tee "$d/.cache/diagonal.log"
GAME=double DESKTOP=1 MARKS=.466,.571,.659 node "$d/live.mjs" | tee "$d/.cache/desktop.log"
STYLE=festival DETAIL=1 QUICK=1 node "$d/live.mjs" | tee "$d/.cache/detail.log"
for line in 0 1 2 3 4
do
  SHOTS=1 STYLE=modern LINE=$line MARKS=.329,.659 node "$d/live.mjs"
done
