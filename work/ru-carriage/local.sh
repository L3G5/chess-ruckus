#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p .cache
export TMPDIR="$PWD/.cache"
tag=${1:-trial}
for test in contacts self
do
  node --import tsx "$test.ts" > ".cache/$tag-$test.log" &
  node --import tsx "$test.ts" --photo > ".cache/$tag-$test-photo.log"
  wait
done
