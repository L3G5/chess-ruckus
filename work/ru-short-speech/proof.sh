#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-short-speech
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
export TIMES='.16 .255 .31 .356 .414 .466 .5 .548 .572 .592 .602 .617 .653 .69 .795'
shots=()
for set in modern festival court medieval
do
  shots+=("$set,phone,41,final" "$set,reversephoto,42,final" "$set,large,44,final")
  shots+=("$set,spanish,41,final" "$set,spanishreverse,42,final")
  shots+=("$set,crowd,41,final" "$set,crowdblackreversephoto,42,final")
done
node "$d/review.mjs" "${shots[@]}" | tee "$d/.cache/phone.log"
DESKTOP=1 node "$d/review.mjs" {court,medieval,modern,festival},desktop,42,final | tee "$d/.cache/desktop.log"
TIMES='.21 .31 .414 .5 .592 .617 .632 .646 .654 .668 .686 .706 .74 .779 .825 .94' node "$d/review.mjs" modern,promotion,41,final festival,promotionblackreverse,42,final medieval,promotionbishopreversephoto,43,final court,promotionbishopblack,44,final festival,promotionrook,43,final modern,promotionrookblackphoto,44,final court,promotionknightreversephoto,41,final medieval,promotionknightblackreverse,42,final | tee "$d/.cache/promotion.log"
DESKTOP=1 TIMES='.31 .414 .5 .572 .592 .617' node "$d/review.mjs" medieval,spanish,42,finaldesktop | tee "$d/.cache/livedesktop.log"
TIMES='.19 .21 .31 .414 .5 .592 .617 .646 .656 .674 .686 .706 .74 .779 .825 .94' node "$d/review.mjs" festival,promotionbishopblackphotoquick,42,final festival,promotionreversephotoquick,41,final | tee "$d/.cache/quick.log"
