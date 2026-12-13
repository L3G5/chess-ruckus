#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-blessing
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
phone=()
desktop=()
for style in court festival medieval modern
do
  phone+=("$style,phone,41,final" "$style,reversephoto,42,final" "$style,large,43,final")
  phone+=("$style,opening,43,final" "$style,openingblackreverse,44,final")
  phone+=("$style,crowdpromoted,42,final" "$style,crowdblackreversephoto,41,final")
  phone+=("$style,edge,44,final" "$style,wideedgeblackreverse,43,final")
  desktop+=("$style,desktop,44,final" "$style,detailphoto,43,final")
  desktop+=("$style,openingblack,41,desk" "$style,crowdreversewidephoto,42,desk")
done
TIMES='.135 .186 .261 .305 .337 .367 .397 .418 .44 .459 .482 .502 .52 .543 .56 .602 .631 .661 .71 .749' node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
DESKTOP=1 TIMES='.185 .302 .337 .397 .432 .46 .498 .52 .56 .633 .69 .81' node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
node "$d/review.mjs" court,phonemovie,41,final festival,largemovie,42,final medieval,openingblackmovie,43,final modern,crowdblackreversephotomovie,44,final | tee "$d/.cache/movies.log"
DESKTOP=1 node "$d/review.mjs" modern,desktopmovie,44,final festival,desktopquickmovie,42,final | tee -a "$d/.cache/movies.log"
