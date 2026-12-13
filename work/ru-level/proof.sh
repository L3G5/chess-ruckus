#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-level
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
export TIMES='.12 .169 .201 .211 .224 .275 .373 .43 .5 .523 .556 .6 .635 .663 .69 .795'
shots=()
for set in modern festival court medieval
do
  shots+=("$set,phone,41,final" "$set,reversephoto,42,final" "$set,large,44,final")
  shots+=("$set,crowd,41,final" "$set,crowdblackreversephoto,42,final")
done
node "$d/review.mjs" "${shots[@]}" court,opening,41,final festival,openingreverse,42,final modern,openingreversephotoquick,44,final \
  medieval,corner,43,final festival,cornerblackphoto,41,final court,long,41,final modern,longblackreverse,42,final \
  festival,wide,42,final | tee "$d/.cache/phone.log"
DESKTOP=1 node "$d/review.mjs" {court,medieval,modern,festival},desktop,42,final \
  modern,detail,42,final festival,detailphoto,43,final | tee "$d/.cache/desktop.log"
DESKTOP=1 TIMES='.14 .202 .275 .373 .5 .556 .6 .69 .795' node "$d/review.mjs" \
  modern,crowd,42,desktop medieval,crowdblackreverse,41,desktop court,opening,43,desktop festival,long,41,desktop | tee "$d/.cache/live.log"
