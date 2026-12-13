#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-folding-rule
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
small=()
crowd=()
desktop=()
for set in court festival medieval modern
do
  small+=("$set,phone,41,final" "$set,reversephoto,42,final" "$set,large,43,final")
  crowd+=("$set,crowd,41,final" "$set,crowdreversephoto,42,final")
  crowd+=("$set,crowdblack,43,final" "$set,crowdblackreversephoto,44,final")
  desktop+=("$set,desktop,42,final" "$set,detailphoto,44,final")
done
TIMES='.172 .218 .278 .354 .388 .445 .475 .52 .555 .58 .604 .63 .67 .706 .742 .77 .795 .842' node "$d/review.mjs" "${small[@]}" | tee "$d/.cache/phone.log"
TIMES='.278 .388 .445 .475 .52 .555 .604 .63 .67 .706 .748 .795' node "$d/review.mjs" "${crowd[@]}" | tee "$d/.cache/crowd.log"
DESKTOP=1 TIMES='.278 .388 .445 .475 .52 .555 .604 .63 .67 .706 .748 .795' node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
DESKTOP=1 TIMES='.278 .445 .52 .604 .706 .795' node "$d/review.mjs" court,crowd,41,desk festival,crowdblackreversephoto,43,desk medieval,rank,44,desk modern,crowdreversequick,42,desk | tee "$d/.cache/desk.log"
TIMES='.278 .445 .52 .604 .706 .795' node "$d/review.mjs" court,live,44,final festival,livereverse,43,final modern,rankreverse,42,final medieval,rank,41,final court,crowdwide,41,final modern,rankwide,42,final | tee "$d/.cache/edge.log"
node "$d/review.mjs" court,phonemovie,42,final festival,largemovie,41,final modern,crowdblackreversephotomovie,44,final | tee "$d/.cache/movies.log"
DESKTOP=1 node "$d/review.mjs" medieval,desktopmovie,43,final modern,desktopquickmovie,41,final | tee -a "$d/.cache/movies.log"
