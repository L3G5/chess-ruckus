#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-budget
mkdir -p "$base/.cache"
export TMPDIR="$PWD/$base/.cache"
export XDG_CACHE_HOME="$TMPDIR"
export XDG_CONFIG_HOME="$TMPDIR"
# The same legal positions for White and Black include both extremes of
# the automatic lens. The view down the file exercises both face replacements.
for key in file diagonal black rank
do
  flags=()
  if [[ "$key" == file ]]; then flags+=(PHOTO=1); fi
  if [[ -n "${REUSE:-}" ]]; then flags+=(SHOTS=1); fi
  env "${flags[@]}" MARKS=.382,.455,.551,.596,.868 GAME="$key" node "$base/live.mjs" | tee "$base/.cache/live-$key.log"
done
GAME=black DESKTOP=1 WIDE=1 MARKS=.382,.455,.868 node "$base/live.mjs" | tee "$base/.cache/live-desktop.log"
GAME=file STYLE=festival DETAIL=1 QUICK=1 node "$base/live.mjs" | tee "$base/.cache/live-detail.log"
GAME=rank FAST=1 QUICK=1 node "$base/live.mjs" | tee "$base/.cache/live-fast.log"
for row in 0 1 2 3 4
do
  GAME=rank STYLE=modern LINE="$row" MARKS=.382,.455,.868 SHOTS=1 node "$base/live.mjs" | tee "$base/.cache/line-$row.log"
done
node "$base/visibility.mjs" | tee "$base/.cache/visibility.log"
