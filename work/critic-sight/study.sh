#!/usr/bin/env bash
set -euo pipefail
out=work/critic-sight
layout=${SIZES:-desktop}
prefix=${NAME:-rotate-}
NAME=$prefix node "$out/matrix.mjs" "$@" > "$out/${prefix}run.log" 2>&1
for size in ${layout//,/ }; do
  keys=()
  for key in "$@";do keys+=("$prefix$key-$size");done
  node "$out/stats.mjs" "${keys[@]}" >> "$out/${prefix}run.log"
  node "$out/compare.mjs" "${BASE:-full}-$size" "${keys[@]}"
done
