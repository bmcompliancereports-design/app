#!/bin/bash
# usage: scripts/stills.sh <outdir> <frame...>   renders spot-check frames through one bundle
d=$1; shift; mkdir -p "$d"
[ -n "$SKIP_BUNDLE" ] || npx remotion bundle src/index.ts --out-dir out/bundle --log=error
printf '%s\n' "$@" | xargs -P 4 -I{} npx remotion still out/bundle GSTUDIO-FINAL "$d/f{}.png" --frame={} --browser-executable=/opt/pw-browsers/chromium --log=error
