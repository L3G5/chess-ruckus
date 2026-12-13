#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-lifting
mkdir -p "$base/.cache"
export TMPDIR="$PWD/$base/.cache"
node --import tsx --test --test-concurrency=1 "$base/lifting.test.ts" \
  work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts \
  work/ru-entracte-royals/royals.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext \
  --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler \
  --types node,vite/client "$base"/*.ts
if [[ -n "${SWEEP:-}" ]]; then
  for lane in rank file diagonal
  do
    flags=(DENSE=1)
    case "$lane" in
      file) flags=(FILE=1 STEPS=5);;
      diagonal) flags+=(DIAGONAL=1);;
    esac
    status=0
    env "${flags[@]}" node --import tsx "$base/measure.ts" | tee "$base/.cache/full-$lane.log" || status=$?
    env "${flags[@]}" node "$base/report.mjs"
    if [[ "$status" -gt 0 ]]; then exit "$status"; fi
  done
fi
