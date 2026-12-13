#!/bin/sh
set -eu
cd "$(dirname "$0")"/../critic-table-talk
mkdir -p .cache ../ru-rematches/.cache
export PYTHONDONTWRITEBYTECODE=1
if [ ! -s .cache/fresh.jsonl ]; then
  node --import tsx fresh.ts 30 > .cache/fresh.jsonl
fi
if [ ! -s .cache/short.jsonl ]; then
  node --import tsx ../critic-repertory/games.ts 40 > .cache/short.jsonl
fi
for suite in long short; do
  LONG=1
  if [ "$suite" = short ]; then LONG=0; fi
  export LONG
  for rematch in 0 1; do
    REMATCH="$rematch" node --import tsx --import ./register.mjs read.ts > "../ru-rematches/.cache/$suite-$rematch.jsonl"
  done
  python3 ../ru-rematches/compare.py "$suite" --all
done
