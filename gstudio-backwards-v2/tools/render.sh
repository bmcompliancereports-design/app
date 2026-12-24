#!/usr/bin/env bash
# Full master: 1080×1920, 60/1, yuv420p, bt709, no audio. Arguments: OUT IMAGE_FORMAT COMPOSITION FRAMES
# Four frame ranges render side by side as lossless-enough PNG→H.264 segments (closed GOPs), then join without re-encoding.
set -euo pipefail
cd "$(dirname "$0")/.."; OUT=${1:-out/GSTUDIO_BACKWARDS_32S_V2_MASTER_60FPS.mp4}; IMG=${2:-png}; COMP=${3:-Backwards32}; N=${4:-2160}; Q=$(((N+3)/4))
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p "$(dirname "$OUT")"
npx remotion bundle src/index.ts --out-dir "$T/b" --log=error >/dev/null
P=(); for i in 0 1 2 3; do a=$((i*Q)); b=$((a+Q-1)); [ $b -lt $N ] || b=$((N-1))
  npx remotion render "$T/b" "$COMP" "$T/$i.mp4" --frames=$a-$b --codec=h264 --crf=${CRF:-13} --x264-preset=medium --pixel-format=yuv420p --color-space=bt709 --image-format="$IMG" --muted --concurrency=1 --log=error >"$T/$i.log" 2>&1 & P+=($!); echo "file '$T/$i.mp4'" >> "$T/l"; done
for p in "${P[@]}"; do wait "$p" || { cat "$T"/*.log; exit 1; }; done
ffmpeg -v error -y -f concat -safe 0 -i "$T/l" -map 0:v:0 -an -c copy -video_track_timescale 15360 -movflags +faststart "$OUT"
