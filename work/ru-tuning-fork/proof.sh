#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-tuning-fork
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
phone=()
desktop=()
for style in modern festival court medieval
do
  phone+=("$style,phone,41,final" "$style,reverseblackphoto,42,final")
  phone+=("$style,centralphoto,41,final" "$style,centralreversephoto,42,final")
  phone+=("$style,crowd,43,final" "$style,crowdblackreversephoto,44,final")
  desktop+=("$style,desktop,41,final" "$style,detailreverseblackphoto,42,final")
  desktop+=("$style,centralphoto,43,desktop" "$style,centralreversephoto,44,desktop")
done
export TIMES='.245 .355 .38 .397 .45 .493 .519 .535 .557 .594 .624 .864'
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
export TIMES='.355 .397 .493 .532 .557 .624'
DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
export TIMES='.062 .175 .24 .355 .397 .493 .532 .557 .624 .702 .864 .975'
node "$d/review.mjs" modern,long,41,edge festival,longblackreversephoto,42,edge court,cornerblack,43,edge medieval,cornerreverse,44,edge modern,crowdwidequick,41,edge festival,crowdblackwidereversephoto,42,edge | tee "$d/.cache/edge.log"
TIMES='.355 .382 .493 .532 .557 .624' node "$d/review.mjs" modern,crowdreverse,41,mirror festival,crowdreversephoto,42,mirror medieval,crowdreverse,43,mirror court,crowdreversephoto,44,mirror | tee "$d/.cache/mirror.log"
if [[ "${FILM:-}" = 1 ]]; then
  node "$d/review.mjs" modern,phonemovie,41,final festival,centralreversephotomovie,42,final court,phonequickmovie,43,final | tee "$d/.cache/film.log"
fi
