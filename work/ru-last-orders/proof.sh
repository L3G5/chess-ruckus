#!/usr/bin/env bash
set -euo pipefail
# Run from the repository root. Vite, Playwright and the probes stay local.
cd "$(dirname "$0")/../.."
dir=work/ru-last-orders
mkdir -p "$dir/.cache" "$dir/screens"
args=()
for style in court festival medieval modern
do
  args+=("$style,phone,42,final" "$style,reverse,43,final" "$style,large,44,final")
  args+=("$style,crowdpromoted,41,final" "$style,crowdblackreversephoto,42,final")
  args+=("$style,corner,43,final" "$style,cornerblackreverse,44,final")
done
TIMES='.21 .279 .33 .39 .415 .46 .49 .526 .545 .584 .605 .622 .645 .68 .749' node "$dir/review.mjs" "${args[@]}" | tee "$dir/.cache/phone.log"
DESKTOP=1 TIMES='.279 .39 .417 .466 .49 .521 .545 .614 .645' node "$dir/review.mjs" {court,festival,medieval,modern},desktop,42,final | tee "$dir/.cache/desktop.log"
