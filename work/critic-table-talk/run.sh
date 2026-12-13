#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p .cache
export TSX_DISABLE_CACHE=1 TMPDIR="$PWD/.cache" PYTHONDONTWRITEBYTECODE=1
node --import tsx genders.ts > .cache/cast.txt
node --import tsx copy.ts > .cache/ru.txt
node --import tsx verify.ts
if [ ! -s .cache/short.jsonl ]; then
  if [ -s ../critic-repertory/games.log ]; then
    cp ../critic-repertory/games.log .cache/short.jsonl
  else
    node --import tsx ../critic-repertory/games.ts 40 > .cache/short.jsonl
  fi
fi
if [ ! -s .cache/fresh.jsonl ]; then
  node --import tsx fresh.ts 30 > .cache/fresh.jsonl
fi
node --import tsx --import ./register.mjs read.ts > .cache/results.jsonl
LONG=1 node --import tsx --import ./register.mjs read.ts > .cache/long.jsonl
python3 scores.py > .cache/short-summary.txt
python3 longer.py > .cache/long-summary.txt
node --import tsx library.ts "$@" > .cache/library-current.txt
head -9 .cache/short-summary.txt
head -16 .cache/long-summary.txt
