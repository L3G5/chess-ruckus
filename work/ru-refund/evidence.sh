#!/usr/bin/env bash
# Replay from both seats, with the phone and desktop boards, then render the gallery.
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-refund
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
LINE=3 node "$d/live.mjs" | tee "$d/.cache/reply-phone.log"
GAME=rank node "$d/live.mjs" | tee "$d/.cache/rank-phone.log"
GAME=edge PHOTO=1 MARKS=.354,.458,.56,.65 node "$d/live.mjs" | tee "$d/.cache/edge-phone.log"
GAME=centre WIDE=1 MARKS=.354,.56,.65 node "$d/live.mjs" | tee "$d/.cache/centre-phone.log"
GAME=centre DESKTOP=1 QUICK=1 node "$d/live.mjs" | tee "$d/.cache/centre-desktop.log"
GAME=reply FAST=1 QUICK=1 node "$d/live.mjs" | tee "$d/.cache/reply-fast.log"
GAME=centre STYLE=festival DETAIL=1 QUICK=1 node "$d/live.mjs" | tee "$d/.cache/centre-detail.log"
FILM=1 bash "$d/gallery.sh"
