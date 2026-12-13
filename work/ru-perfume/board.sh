#!/usr/bin/env bash
# Real legal captures, live captions, both seats and zoom preferences.
set -euo pipefail
cd "$(dirname "$0")/../.."
base=work/ru-perfume
mkdir -p "$base/.cache"
export TMPDIR="$PWD/$base/.cache"
status=0
for key in file-h short-diagonal diagonal file-d dense-qn
do
  options=()
  case "$key" in
    short-diagonal) options=(PHOTO=1 LANG_TEST=en) ;;
    diagonal) options=(DESKTOP=1) ;;
    file-d) options=(DESKTOP=1 PHOTO=1 LANG_TEST=en WIDE=1) ;;
    dense-qn) options=(LANG_TEST=en) ;;
  esac
  env "${options[@]}" GAME="$key" node "$base/live.mjs" >"$base/.cache/$key.log" 2>&1 || status=1
  head -n 20 "$base/.cache/$key.log"
done
exit "$status"
