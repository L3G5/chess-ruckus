#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-blind
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
phone=()
live=()
desk=()
for set in court festival medieval modern
do
  phone+=("$set,phone,41,final" "$set,largereversephoto,44,final")
  live+=("$set,crowdblack,42,final" "$set,crowdblackreversephoto,43,final")
  desk+=("$set,desktop,42,final" "$set,detailreversephoto,44,final")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
node "$d/review.mjs" "${live[@]}" | tee "$d/.cache/crowd.log"
DESKTOP=1 node "$d/review.mjs" "${desk[@]}" | tee "$d/.cache/desktop.log"
DESKTOP=1 TIMES='.222 .33 .445 .495 .52 .59 .65 .68' node "$d/review.mjs" court,crowd,41,final festival,crowdreversephoto,44,final modern,crowdphoto,43,final medieval,crowdreversequick,42,final | tee "$d/.cache/live.log"
TIMES='.278 .389 .445 .52 .614 .68 .725 .795' node "$d/review.mjs" court,rank,42,final modern,rankreverse,44,final medieval,rankwide,43,final festival,livereverse,42,final | tee "$d/.cache/file.log"
if [[ -n "${FILM:-}" ]]; then
  DESKTOP=1 node "$d/review.mjs" medieval,detailmovie,41,final | tee "$d/.cache/film.log"
fi
