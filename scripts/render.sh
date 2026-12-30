#!/bin/bash
# render.sh <composition> <frames> <output> [crf]: four single-tab processes, joined without re-encoding, then the locked audio.
set -e; cd "$(dirname "$0")/.."; C=$1; N=$2; O=$3; Q=${4:-16}; T=out/parts-$C; rm -rf "$T"; mkdir -p "$T"
npx remotion bundle src/index.ts --public-dir assets --out-dir "$T/bundle" --log=error >/dev/null
P=(); for i in 0 1 2 3; do npx remotion render "$T/bundle" "$C" "$T/$i.mp4" --frames=$((N*i/4))-$((N*(i+1)/4-1)) --concurrency=1 --timeout=900000 --muted --codec=h264 --crf=$Q --x264-preset=fast --pixel-format=yuv420p --color-space=bt709 --browser-executable="$CHROME_BIN" > "$T/$i.log" 2>&1 & P+=($!); done
for p in "${P[@]}"; do wait $p; done
for i in 0 1 2 3; do echo "file '$i.mp4'"; done > "$T/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$T/list.txt" -i assets/audio_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$O"; echo DONE "$O"
