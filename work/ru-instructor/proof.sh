#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-instructor
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
phone=()
desktop=()
for set in court festival medieval modern
do
  phone+=("$set,phone,41,final" "$set,reversephoto,42,final" "$set,large,43,final")
  phone+=("$set,pin,41,final" "$set,pinreverse,42,final")
  phone+=("$set,crowd,43,final" "$set,crowdblackreversephoto,44,final")
  desktop+=("$set,desktop,42,final" "$set,detailphoto,44,final")
done
TIMES='.155 .247 .305 .375 .407 .447 .47 .49 .515 .541 .565 .601 .636 .668 .693 .725 .795 .842' node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/phone.log"
DESKTOP=1 TIMES='.155 .305 .407 .47 .49 .515 .54 .565 .601 .653 .719 .814' node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/desktop.log"
TIMES='.2 .305 .407 .47 .515 .565 .617 .637 .654 .687 .706 .739 .779 .8 .846 .96' node "$d/review.mjs" \
  modern,promotion,41,final festival,promotionblackreverse,42,final medieval,promotionbishopreversephoto,43,final court,promotionbishopblack,44,final \
  festival,promotionrook,43,final modern,promotionrookblackphoto,44,final court,promotionknightreversephoto,41,final medieval,promotionknightblackreverse,42,final \
  festival,promotionbishopblackphotoquick,42,final court,promotionbishopreversephotoquick,41,final | tee "$d/.cache/promotion.log"
DESKTOP=1 TIMES='.305 .407 .47 .515 .565 .635' node "$d/review.mjs" medieval,pin,42,finaldesktop modern,pinreversephotoquick,41,finaldesktop | tee "$d/.cache/livedesktop.log"
TIMES='.305 .407 .47 .515 .565 .635' node "$d/review.mjs" festival,corner,41,final modern,cornerblackreverse,42,final medieval,pinwide,43,final | tee "$d/.cache/edge.log"
node "$d/review.mjs" court,phonemovie,42,final festival,largemovie,41,final modern,pinmovie,41,final medieval,crowdblackreversephotomovie,44,final | tee "$d/.cache/movies.log"
DESKTOP=1 node "$d/review.mjs" medieval,desktopmovie,43,final modern,desktopquickmovie,42,final | tee -a "$d/.cache/movies.log"
