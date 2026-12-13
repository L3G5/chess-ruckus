#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-ovation
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
FILM=1 bash "$d/gallery.sh"
node --import tsx "$d/scored.mjs" | tee "$d/.cache/mix.log"
MARKS=.204,.288,.465,.562,.616,.667,.726,.795,.917 node "$d/live.mjs" | tee "$d/.cache/phone.log"
GAME=edge PHOTO=1 MARKS=.288,.562,.616,.795 node "$d/live.mjs" | tee "$d/.cache/edge.log"
GAME=dense-qp DESKTOP=1 WIDE=1 MARKS=.562,.795 node "$d/live.mjs" | tee "$d/.cache/desktop.log"
STYLE=festival DETAIL=1 QUICK=1 node "$d/live.mjs" | tee "$d/.cache/detail.log"
for line in 0 1 2 3 4
do
  SHOTS=1 STYLE=modern LINE=$line MARKS=.288,.616 node "$d/live.mjs"
done
