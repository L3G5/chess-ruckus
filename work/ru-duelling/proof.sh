#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-duelling
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache"
export TIMES='.134 .237 .316 .375 .417 .466 .497 .557 .601 .646 .717 .86'
phone=()
desktop=()
for style in modern festival court medieval
do
  phone+=("$style,phone,41,final" "$style,reverseblackphoto,42,final" "$style,large,43,final")
  phone+=("$style,opening,41,final" "$style,openingreverse,42,final")
  phone+=("$style,crowd,43,final" "$style,crowdblackreversephoto,44,final")
  phone+=("$style,openingwidequick,42,final" "$style,openingwidereversephoto,43,final")
  desktop+=("$style,desktop,41,final" "$style,detailreverseblackphoto,42,final")
  desktop+=("$style,opening,43,desktop" "$style,openingwidereverse,44,desktop")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
export TIMES='.316 .406 .466 .557 .646 .715'
DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
TIMES='.12 .207 .316 .402 .466 .557 .646 .717 .786 .86 .898 .965' node "$d/review.mjs" modern,long,41,final festival,longblackreversephoto,42,final medieval,cornerblack,43,final court,cornerreverse,44,final | tee "$d/.cache/edge.log"
if [[ "${FILM:-}" = 1 ]]; then
  node "$d/review.mjs" court,phonemovie,42,final modern,openingmovie,41,final festival,crowdblackreversephotomovie,44,final medieval,phonequickmovie,43,final | tee "$d/.cache/film.log"
fi
