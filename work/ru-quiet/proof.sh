#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-quiet
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache"
node "$d/sight.mjs" | tee "$d/.cache/phone-mask.log"
DESKTOP=1 node "$d/sight.mjs" | tee "$d/.cache/desktop-mask.log"
phone=()
desktop=()
for style in modern festival court medieval
do
  phone+=("$style,phone,41,final" "$style,reverseblackphoto,42,final")
  phone+=("$style,opening,48,final" "$style,openingreversephoto,48,final")
  desktop+=("$style,openingphoto,48,desktop" "$style,openingreverse,48,desktop")
  desktop+=("$style,loose,43,desktop" "$style,detailreverseblackphoto,42,desktop")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
TIMES='.419 .457 .512 .574 .626 .708' DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
TIMES='.11 .24 .419 .457 .512 .574 .626 .708 .74 .795 .881 .97' node "$d/review.mjs" modern,long,41,edge festival,longblackreversephoto,42,edge court,cornerblack,43,edge medieval,cornerreverse,44,edge festival,crowdwidequick,42,edge modern,crowdblackwidereversephoto,43,edge | tee "$d/.cache/edge.log"
if [[ "${FILM:-}" = 1 ]]; then
  node "$d/review.mjs" modern,phonemovie,41,final court,phonequickmovie,43,final | tee "$d/.cache/film.log"
fi
