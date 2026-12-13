#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-cufflink
mkdir -p "$base/.cache" "$base/screens"
export TMPDIR="$PWD/$base/.cache"
phone=()
desktop=()
for style in court festival medieval modern
do
  phone+=("$style,phone,43,final" "$style,largereversephoto,42,final")
  desktop+=("$style,desktop,44,final" "$style,detailreversephoto,41,final")
done
node "$base/review.mjs" "${phone[@]}" | tee "$base/.cache/gallery-phone.log"
DESKTOP=1 node "$base/review.mjs" "${desktop[@]}" | tee "$base/.cache/gallery-desktop.log"
if [[ -n "${FILM:-}" ]]; then
  DESKTOP=1 node "$base/review.mjs" court,detailmovie,43,final medieval,detailmovie,43,final modern,detailmovie,43,final festival,desktopquickmovie,44,final | tee "$base/.cache/film.log"
fi
if [[ -n "${MIX:-}" ]]; then
  node --import tsx "$base/scored.mjs" | tee "$base/.cache/mix.log"
fi
