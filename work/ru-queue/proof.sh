#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-queue
mkdir -p "$d/screens" "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node "$d/live.mjs" | tee "$d/.cache/phone.log"
DESKTOP=1 node "$d/live.mjs" | tee "$d/.cache/desktop.log"
phone=()
desktop=()
for style in court festival medieval modern
do
  phone+=("$style,phone,41,final" "$style,largereversephoto,44,final")
  desktop+=("$style,desktop,42,final" "$style,detailreversephoto,43,final")
done
node "$d/review.mjs" "${phone[@]}" | tee "$d/.cache/gallery-phone.log"
DESKTOP=1 node "$d/review.mjs" "${desktop[@]}" | tee "$d/.cache/gallery-desktop.log"
if [[ -n "${FILM:-}" ]]; then
  DESKTOP=1 node "$d/review.mjs" modern,detailmovie,41,final festival,desktopquickmovie,44,final | tee "$d/.cache/film.log"
fi
