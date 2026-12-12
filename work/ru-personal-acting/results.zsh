#!/usr/bin/env zsh
set -eu
cd "${0:A:h}"
export TSX_DISABLE_CACHE=1
../../node_modules/.bin/tsc -p tsconfig.json
node --import tsx --test acting.test.ts
node --import tsx movement.ts
FULL=1 FRAMES=18 ANGLES=0,45,90,-45,-90 node --import tsx sweep.ts 43 122
