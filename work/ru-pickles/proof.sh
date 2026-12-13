#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-pickles
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
phone=()
desk=()
crowd=()
rank=()
for set in court festival medieval modern
do
  phone+=("$set,phone,41,final" "$set,largereversephoto,42,final")
  desk+=("$set,desktopreverse,43,final" "$set,detailphoto,44,final")
  crowd+=("$set,crowd,42,final" "$set,crowdblackreversephoto,43,final")
  rank+=("$set,rankreverse,42,final" "$set,rankblackphoto,44,final")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
DESKTOP=1 node "$d/review.mjs" "${desk[@]}" | tee "$d/.cache/desktop.log"
export TIMES='.252 .358 .42 .475 .512 .545 .581 .622 .668 .795 .88 .975'
node "$d/review.mjs" "${crowd[@]}" | tee "$d/.cache/crowd.log"
DESKTOP=1 node "$d/review.mjs" "${rank[@]}" | tee "$d/.cache/rank.log"
TIMES='.252 .358 .475 .545 .622 .795' node "$d/review.mjs" court,crowdreverse,41,final festival,rankquick,42,final medieval,crowdwide,42,final modern,crowdblackreversewidephoto,43,final | tee "$d/.cache/wide.log"
if [[ -n "${FILM:-}" ]]; then
  DESKTOP=1 node "$d/review.mjs" medieval,desktopmovie,41,final | tee "$d/.cache/film.log"
fi
