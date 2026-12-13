#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-mic-turn
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
phone=()
desktop=()
for style in modern festival court medieval
do
  phone+=("$style,phone,41,final" "$style,reverseblackphoto,42,final" "$style,large,43,final")
  phone+=("$style,centralphoto,41,final" "$style,centralreversephoto,42,final")
  phone+=("$style,crowd,43,final" "$style,crowdblackreversephoto,44,final")
  phone+=("$style,crowdwidequick,42,final" "$style,crowdblackwidereversephoto,43,final")
  desktop+=("$style,desktop,41,final" "$style,detailreverseblackphoto,42,final")
  desktop+=("$style,centralphoto,43,desktop" "$style,centralreversephoto,44,desktop" "$style,livewidequick,41,desktop")
done
export TIMES='.225 .332 .414 .443 .478 .531 .575 .627 .668 .704 .795 .975'
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
export TIMES='.332 .414 .478 .575 .627 .795'
DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
TIMES='.065 .157 .213 .29 .39 .478 .575 .627 .704 .795 .862 .975' node "$d/review.mjs" modern,long,41,edge festival,longblackreversephoto,42,edge court,cornerblack,43,edge medieval,cornerreverse,44,edge | tee "$d/.cache/edge.log"
if [[ "${FILM:-}" = 1 ]]; then
  node "$d/review.mjs" court,phonemovie,42,final modern,centralmovie,41,final festival,crowdblackreversephotomovie,44,final medieval,phonequickmovie,43,final | tee "$d/.cache/film.log"
fi
