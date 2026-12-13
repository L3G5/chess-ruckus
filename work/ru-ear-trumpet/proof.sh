#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-ear-trumpet
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
export TIMES='.135 .235 .316 .411 .478 .516 .558 .604 .653 .717 .795 .844'
phone=()
desktop=()
for style in modern festival court medieval
do
  phone+=("$style,phone,41,final" "$style,reverseblackphoto,42,final" "$style,large,43,final")
  phone+=("$style,central,41,final" "$style,centralreverse,42,final")
  phone+=("$style,crowd,43,final" "$style,crowdblackreversephoto,44,final")
  phone+=("$style,crowdwidequick,42,final" "$style,crowdblackwidereversephoto,43,final")
  desktop+=("$style,desktop,41,final" "$style,detailreverseblackphoto,42,final")
  desktop+=("$style,crowd,43,desktop" "$style,centralwidereverse,44,desktop")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
export TIMES='.25 .37 .478 .558 .653 .795'
DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
TIMES='.1 .176 .216 .32 .43 .478 .558 .643 .726 .795 .842 .945' node "$d/review.mjs" modern,long,41,final festival,longblackreversephoto,42,final medieval,cornerblack,43,final court,cornerreverse,44,final | tee "$d/.cache/edge.log"
if [[ "${FILM:-}" = 1 ]]; then
  node "$d/review.mjs" court,phonemovie,42,final modern,centralmovie,41,final festival,crowdblackreversephotomovie,44,final medieval,phonequickmovie,43,final | tee "$d/.cache/film.log"
fi
