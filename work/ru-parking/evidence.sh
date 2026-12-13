#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-parking
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
FILM=1 bash "$d/gallery.sh"
MARKS=.243,.349,.428,.487,.609,.721,.91 node "$d/live.mjs" | tee "$d/.cache/phone.log"
GAME=edge PHOTO=1 MARKS=.243,.349,.487,.721 node "$d/live.mjs" | tee "$d/.cache/long.log"
GAME=dense-rn DESKTOP=1 WIDE=1 MARKS=.243,.487,.721 node "$d/live.mjs" | tee "$d/.cache/desktop.log"
STYLE=festival DETAIL=1 QUICK=1 node "$d/live.mjs" | tee "$d/.cache/detail.log"
for line in 0 1 2 3
do
  SHOTS=1 STYLE=modern LINE=$line MARKS=.487,.721 node "$d/live.mjs"
done
