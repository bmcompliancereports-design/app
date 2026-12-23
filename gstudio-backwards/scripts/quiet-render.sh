#!/usr/bin/env bash
# quiet-render.sh <out.mp4> <composition> <from> <to> [crf]: picture only, `to` exclusive. The range is split in two and joined without re-encoding.
set -euo pipefail
cd "$(dirname "$0")/.."; B=work/v23q/bundle; O=$1; C=$2; A=$3; Z=$4; Q=${5:-16}; M=$(((A + Z) / 2)); T=${O%.mp4}
r() { npx remotion render $B "$C" "$1" --frames="$2-$3" --codec=h264 --crf="$Q" --pixel-format=yuv420p --color-space=bt709 --muted --gl=swangle --concurrency=2 --log=error; }
r "$T.1.mp4" "$A" "$((M - 1))" & P=$!; r "$T.2.mp4" "$M" "$((Z - 1))"; wait $P
printf "file '%s'\nfile '%s'\n" "$PWD/$T.1.mp4" "$PWD/$T.2.mp4" > "$T.txt"; ffmpeg -v error -y -f concat -safe 0 -i "$T.txt" -c copy "$O"; rm "$T.1.mp4" "$T.2.mp4" "$T.txt"
