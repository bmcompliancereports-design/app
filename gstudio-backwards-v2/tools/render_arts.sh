#!/usr/bin/env bash
# The arts sequence alone (F420–F629 of the film, 210 frames), rendered before it goes into the master.
set -euo pipefail
cd "$(dirname "$0")/.."; OUT=${1:-out/GSTUDIO_ARTS_EDITORIAL_MOTION_TEST.mp4}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p "$(dirname "$OUT")"
npx remotion bundle src/index.ts --out-dir "$T/b" --log=error >/dev/null
npx remotion render "$T/b" Backwards32 "$OUT" --frames=420-629 --codec=h264 --crf=13 --x264-preset=medium --pixel-format=yuv420p --color-space=bt709 --image-format=png --muted --concurrency=4 --log=error
