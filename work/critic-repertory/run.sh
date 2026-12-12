#!/bin/sh
# Run from git root. 'games.log' contains the saved deterministic move list.
# If missing, regenerate with the existing search code. No existing baseline logs are overwritten.
set -eu
here=work/critic-repertory
export TSX_DISABLE_CACHE=1
if [ ! -s "$here/games.log" ]; then
  node --import tsx "$here/games.ts" 40 > "$here/games.log"
fi
node --import tsx --import "./$here/register.mjs" "$here/audit.ts" > "$here/after.log"
python3 "$here/sum.py" after.log > "$here/after-sum.log"
python3 "$here/identities.py" after.log > "$here/after-identities.log"
grep -E "^\('.*court" "$here/after-sum.log"
