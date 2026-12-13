#!/bin/bash
# Run from the repository root. Optional FILM=1 also writes the fast and slow clips.
set -eu
d=work/ru-royal-wave
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/understudy.test.ts" \
  work/ceremonies/ceremonies.test.ts work/capture-director/captures.test.ts \
  work/choreography/choreography.test.ts work/props/props.test.ts work/ru-props/props.test.ts \
  work/ru-staging/staging.test.ts work/ru-pair-foley/score.test.ts work/ru-six-voices/six.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
OPEN=1 node --import tsx "$d/measure.ts"
shots=()
for style in court festival medieval modern; do
  for view in phone phonereverse phonephoto phonephotoreverse; do
    shots+=("$style,$view,43,final")
  done
done
if [[ -n ${FILM:-} ]]; then
  shots+=(court,phonequickmovie,41,final modern,phonemovie,42,final festival,phonephotoreversemovie,43,final)
fi
node "$d/review.mjs" "${shots[@]}" medieval,large,44,final
ALL=1 node "$d/live.mjs"
node "$d/live.mjs"
DESKTOP=1 node "$d/live.mjs"
