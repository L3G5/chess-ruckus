#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-last-petal
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node "$d/check.mjs" ru-last-petal/petal.test.ts props/props.test.ts ru-six-voices/six.test.ts choreography/choreography.test.ts | tee "$d/.cache/tests.log"
node "$d/check.mjs" ru-last-petal/measure.ts | tee "$d/.cache/contacts.log"
node "$d/live.mjs" | tee "$d/.cache/phone.log"
DESKTOP=1 node "$d/live.mjs" | tee "$d/.cache/desktop.log"
phone=()
desktop=()
for style in court festival medieval modern
do
  phone+=("$style,phone,41,final" "$style,largeblackphoto,44,final")
  desktop+=("$style,desktopblack,42,final" "$style,detailreversephoto,43,final")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/gallery-phone.log"
DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/gallery-desktop.log"
