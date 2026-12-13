#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-carpet
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
FILM=1 bash "$d/gallery.sh"
node --import tsx "$d/scored.mjs" | tee "$d/.cache/mix.log"
MARKS=.227,.359,.435,.53,.565,.643,.883 node "$d/live.mjs" | tee "$d/.cache/phone.log"
GAME=edge PHOTO=1 MARKS=.298,.53,.643,.729 node "$d/live.mjs" | tee "$d/.cache/long.log"
GAME=dense-rq DESKTOP=1 WIDE=1 MARKS=.359,.53,.643 node "$d/live.mjs" | tee "$d/.cache/desktop.log"
STYLE=festival DETAIL=1 QUICK=1 node "$d/live.mjs" | tee "$d/.cache/detail.log"
for line in 0 1 2 3
do
  SHOTS=1 STYLE=modern LINE=$line MARKS=.435,.53 node "$d/live.mjs"
done
