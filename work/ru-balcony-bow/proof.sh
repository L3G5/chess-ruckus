#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-balcony-bow
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache"
node "$d/sight.mjs" | tee "$d/.cache/phone-mask.log"
DESKTOP=1 node "$d/sight.mjs" | tee "$d/.cache/desktop-mask.log"
phone=()
desktop=()
for style in modern festival court medieval
do
  phone+=("$style,phone,41,final" "$style,reverseblackphoto,42,final" "$style,large,43,final")
  phone+=("$style,opening,42,final" "$style,openingreversephoto,42,final")
  phone+=("$style,crowd,43,final" "$style,crowdblackreversephoto,44,final")
  phone+=("$style,openingwidequick,42,final" "$style,loosewidereversephoto,43,final")
  desktop+=("$style,desktop,41,final" "$style,detailreverseblackphoto,42,final")
  desktop+=("$style,openingphoto,42,desktop" "$style,openingreverse,42,desktop" "$style,loose,44,desktop")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
TIMES='.269 .442 .502 .534 .609 .686' DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
TIMES='.11 .23 .314 .442 .502 .545 .609 .686 .765 .864 .91 .97' node "$d/review.mjs" modern,long,41,final festival,longblackreversephoto,42,final medieval,cornerblack,43,final court,cornerreverse,44,final | tee "$d/.cache/edge.log"
if [[ "${FILM:-}" = 1 ]]; then
  node "$d/review.mjs" modern,phonemovie,42,final festival,openingphotomovie,42,final court,openingreversemovie,42,final medieval,phonequickmovie,43,final | tee "$d/.cache/film.log"
fi
