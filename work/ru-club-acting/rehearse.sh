#!/usr/bin/env bash
set -eu
export TSX_DISABLE_CACHE=1 DETAIL=1 METRIC="${METRIC:-own eye to glove}" LIMIT=.045
folder='work/ru-club-acting'
pids=()
for style in festival court; do
  STYLE="$style" ON_BOARD=1 node --import tsx "$folder/clearance.ts" "$@" >"$folder/$style-board.log" &
  pids+=($!)
  STYLE="$style" node --import tsx "$folder/clearance.ts" "$@" >"$folder/$style-library.log" &
  pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done
cat "$folder"/{festival,court}-{board,library}.log
