#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-inflation
mkdir -p "$base/.cache"
export TMPDIR="$PWD/$base/.cache"
# Review all the angles before reporting any individual failed check.
status=0
record_view(){
  local name=$1
  shift
  env "$@" node "$base/live.mjs" | tee "$base/.cache/$name.log" || status=$?
}

# Four legal phone games. Optionally reuse their depth masks after
# running the same four positions with QUICK=1.
for key in reply edge centre far
do
  flags=()
  if [[ "$key" == edge ]]; then flags+=(PHOTO=1); fi
  if [[ -n "${REUSE:-}" ]]; then flags+=(SHOTS=1); fi
  record_view "live-$key" "${flags[@]}" MARKS=.163,.352,.5,.583,.903 GAME="$key"
done
record_view live-desktop GAME=far DESKTOP=1 WIDE=1 MARKS=.5,.657
record_view live-detail GAME=centre STYLE=festival DETAIL=1 QUICK=1
record_view live-fast GAME=edge FAST=1 QUICK=1
for row in 0 1 2 3 4
do
  record_view "line-$row" GAME=reply STYLE=modern LINE="$row" MARKS=.303,.5,.903 SHOTS=1
done
node "$base/visibility.mjs" | tee "$base/.cache/visibility.log"
exit "$status"
