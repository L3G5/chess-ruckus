#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-slate
mkdir -p "$base/.cache"
export TMPDIR="$PWD/$base/.cache"

inspect_slate_casts() {
  local label="$1"
  shift
  if ! env "$@" node --import tsx "$base/measure.ts" | tee "$base/.cache/check-$label.log"
  then
    env "$@" node "$base/report.mjs"
    return 1
  fi
}

# Fill the spaces around the path. Rehearse again in the empty theatre.
if [[ -z "${VARIATIONS_ONLY:-}" ]]; then
  inspect_slate_casts regular
  inspect_slate_casts diagonal DIAG=1
  inspect_slate_casts file FILE=1 STEPS=4
  inspect_slate_casts open OPEN=1
fi

# Four cast and costume combinations concentrating on the handoff,
# both peeks, the answer and the jump out of a crowded square.
export MARKS='.121 .157 .197 .225 .247 .284 .31 .332 .348 .365 .377 .399 .411 .433 .449 .465 .487 .515 .532 .539 .551 .565 .578 .588 .596 .601 .605 .611 .615 .623 .639 .66 .671 .688 .7 .716 .73 .74 .76 .772 .778 .79 .804 .815 .821 .839 .864 .892 .938 .957'
inspect_slate_casts rank-casts DENSE=1
inspect_slate_casts diagonal-casts DENSE=1 DIAG=1
inspect_slate_casts file-casts DENSE=1 FILE=1 STEPS=4
