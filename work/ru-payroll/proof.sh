#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-payroll
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
node "$d/sight.mjs" | tee "$d/.cache/phone-mask.log"
DESKTOP=1 node "$d/sight.mjs" | tee "$d/.cache/desktop-mask.log"
phone=()
desktop=()
for style in modern medieval court festival
do
  phone+=("$style,phone,41,final" "$style,largeblackreversephoto,42,final")
  phone+=("$style,opening,46,phone" "$style,openingblackreversephoto,43,phone")
  phone+=("$style,crowdreversephoto,43,phone" "$style,openingwidequick,46,phone")
  desktop+=("$style,desktop,43,final" "$style,detailblackreversephoto,44,final")
  desktop+=("$style,openingphoto,46,desktop" "$style,openingreverse,46,desktop")
done
TIMES='.159 .232 .302 .361 .411 .456 .497 .536 .58 .605 .63 .648 .673 .698 .727 .795 .85 .899' node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
TIMES='.232 .411 .456 .536 .58 .605 .63 .67 .695 .726 .795 .89' DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
if [[ "${FILM:-}" = 1 ]]; then
  node "$d/review.mjs" modern,openingmovie,46,phone court,phonequickmovie,43,final festival,crowdreversephotomovie,43,phone | tee "$d/.cache/film.log"
fi
