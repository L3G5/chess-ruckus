#!/usr/bin/env bash
# Run the isolated refund tests and the neighboring shared suites in one process.
set -euo pipefail
cd "$(dirname "$0")/../.."
d=work/ru-refund
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache" XDG_CACHE_HOME="$PWD/$d/.cache" XDG_CONFIG_HOME="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/refund.test.ts" \
  work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts \
  work/ru-entracte-towers/towers.test.ts work/ru-pair-foley/score.test.ts | tee "$d/.cache/results.log"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 \
  --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
if [[ -n "${DENSE:-}" ]]; then
  function measureRefundCast() {
    local result=0
    node --import tsx "$d/measure.ts" | tee "$d/.cache/mesh-$1.log" || result=$?
    node "$d/report.mjs"
    return "$result"
  }
  measureRefundCast close
  export FILE=1 STEPS=6
  export MARKS="$(seq .014 .003 .221) .24 .291 .32 .35 .398 .421 .431 .443 .451 .457 $(seq .466 .003 .722) .56 .585 .618 .65 .736 .759 .814 .837 .85 .866 .891 .917 .95"
  measureRefundCast file
fi
