#!/bin/bash
# Bakes, mixes and renders the final file. Composition ids cannot hold an underscore, hence GSTUDIO-FINAL.
set -e
python3 scripts/painter.py; scripts/mix.sh
npx remotion render src/index.ts GSTUDIO-FINAL out/GSTUDIO_BACKWARDS_FINAL.mp4 --codec=h264
