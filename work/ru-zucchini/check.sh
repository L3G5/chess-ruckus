#!/usr/bin/env bash
set -euo pipefail
out=work/ru-zucchini
export GRIP=1 HEAD=1 FULL=1 VIEW=current
for PLAN in before current; do
  export PLAN
  export SEEDS=42,43,51,53
  NAME=live-$PLAN SIZES=desktop,phone node "$out/sweep.mjs"
  NAME=wide-$PLAN ZOOM=off node "$out/sweep.mjs"
  NAME=fast-$PLAN SLOW=off SEEDS=42,43 node "$out/sweep.mjs"
  NAME=lib-$PLAN SEEDS=42,43 SIZES=desktop,phone node "$out/library.mjs"
done
for pair in live:desktop live:phone wide:desktop fast:desktop lib:library-desktop lib:library-phone; do
  left="${pair%:*}-before-${pair#*:}"
  right="${pair%:*}-current-${pair#*:}"
  node "$out/physical.mjs" "$left" "$right"
  node "$out/compare.mjs" "$left" "$right"
done
