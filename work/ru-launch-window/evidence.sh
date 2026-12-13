#!/usr/bin/env bash
# Collect the three crowded legal games, both player sizes and two silent films.
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-launch-window
mkdir -p "$base/.cache"
export TMPDIR="$PWD/$base/.cache"
node "$base/live.mjs" | tee "$base/.cache/dense-phone.log"
GAME=reply PHOTO=1 node "$base/live.mjs" | tee "$base/.cache/reply-phone.log"
GAME=corner WIDE=1 node "$base/live.mjs" | tee "$base/.cache/corner-phone.log"
GAME=corner DESKTOP=1 QUICK=1 node "$base/live.mjs" | tee "$base/.cache/corner-desktop.log"
FILM=1 bash "$base/gallery.sh"
