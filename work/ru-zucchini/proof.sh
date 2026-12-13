#!/usr/bin/env bash
set -euo pipefail
out=work/ru-zucchini
export VIEW=current
for PLAN in before current; do
  export PLAN
  TIMES=.3,.45,.51,.56,.59,.627,.677,.759 SEEDS=42 NAME=$PLAN node "$out/shots.mjs"
  TIMES=.52,.57,.615,.655,.71,.786 SEEDS=43 NAME=$PLAN STYLES=festival,modern node "$out/shots.mjs"
  TIMES=.56,.675 SEEDS=42 SIZES=phone STYLES=festival ONE=b NAME=$PLAN node "$out/shots.mjs"
done
