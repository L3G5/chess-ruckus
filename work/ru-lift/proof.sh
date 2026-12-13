#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-lift
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
node "$d/sight.mjs" | tee "$d/.cache/phone-mask.log"
DESKTOP=1 node "$d/sight.mjs" | tee "$d/.cache/desktop-mask.log"
phone=()
desktop=()
for style in modern medieval court festival
do
  phone+=("$style,phone,41,final" "$style,largeblackreversephoto,42,final")
  phone+=("$style,opening,45,phone" "$style,openingreversephoto,45,phone")
  phone+=("$style,crowdblackreverse,43,phone" "$style,loosewidequickphoto,44,phone")
  desktop+=("$style,desktop,43,final" "$style,detailblackreversephoto,44,final")
  desktop+=("$style,openingphoto,45,desktop" "$style,openingreverse,45,desktop")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
TIMES='.266 .371 .447 .508 .55 .615 .694 .795 .899' DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
TIMES='.17 .267 .323 .371 .447 .508 .55 .615 .694 .795 .899 .977' node "$d/review.mjs" modern,corner,41,final medieval,cornerblackreversephoto,42,final festival,openingwide,45,final court,crowdphoto,43,final | tee "$d/.cache/edge.log"
if [[ "${FILM:-}" = 1 ]]; then
  DESKTOP=1 node "$d/review.mjs" modern,detailmovie,41,final medieval,desktopquickmovie,44,final | tee "$d/.cache/film.log"
fi
