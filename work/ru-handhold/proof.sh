#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-handhold
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
phone=()
desktop=()
for set in court festival medieval modern
do
  phone+=("$set,phone,42,final" "$set,reverse,43,final" "$set,large,44,final")
  phone+=("$set,opening,41,final" "$set,openingblackreversephoto,42,final")
  phone+=("$set,crowdpromoted,42,final" "$set,crowdblackreversephoto,43,final")
  phone+=("$set,edge,43,final" "$set,edgeblackreverse,44,final")
  desktop+=("$set,desktop,42,final" "$set,detailphoto,43,final")
done
TIMES='.16 .235 .29 .337 .365 .415 .455 .477 .497 .512 .54 .57 .603 .625 .675 .697 .72 .749 .79 .854' node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
DESKTOP=1 TIMES='.235 .337 .365 .43 .485 .512 .54 .57 .61 .675 .725 .814' node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
node "$d/review.mjs" court,phonemovie,42,final festival,largemovie,41,final modern,openingmovie,42,final medieval,crowdblackreversephotomovie,44,final | tee "$d/.cache/movies.log"
DESKTOP=1 node "$d/review.mjs" medieval,desktopmovie,43,final modern,desktopquickmovie,42,final | tee -a "$d/.cache/movies.log"
