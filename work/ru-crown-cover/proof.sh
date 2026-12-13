#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-crown-cover
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
node "$d/sight.mjs" | tee "$d/.cache/phone-mask.log"
DESKTOP=1 node "$d/sight.mjs" | tee "$d/.cache/desktop-mask.log"
phone=()
desktop=()
for style in modern medieval court festival
do
  phone+=("$style,phone,41,final" "$style,largeblackreversephoto,43,final")
  phone+=("$style,opening,41,phone" "$style,openingreversephoto,43,phone")
  desktop+=("$style,desktop,43,final" "$style,detailblackreversephoto,41,final")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
TIMES='.258 .331 .375 .442 .547 .604 .625 .711 .795' DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
TIMES='.19 .258 .375 .442 .547 .567 .625 .711 .795' node "$d/review.mjs" modern,corner,43,edge medieval,cornerblackreversephoto,41,edge festival,loosewide,43,edge court,crowdphoto,41,edge | tee "$d/.cache/edge.log"
TIMES='.258 .331 .375 .442 .547 .604 .625 .711 .795' DESKTOP=1 node "$d/review.mjs" modern,openingquickreverse,43,dash medieval,openingquickphoto,41,dash court,openingquick,41,dash festival,openingquickreversephoto,43,dash | tee "$d/.cache/dash.log"
if [[ "${FILM:-}" = 1 ]]; then
  DESKTOP=1 node "$d/review.mjs" modern,detailmovie,41,final | tee "$d/.cache/film.log"
fi
