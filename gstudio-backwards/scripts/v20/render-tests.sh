#!/usr/bin/env bash
# Motion tests with the finished mix at its true position. Work files only; never the final master.
set -euo pipefail
cd "$(dirname "$0")/../.."; mkdir -p work/v20; export NODE_NO_WARNINGS=1
npx remotion bundle src/index.ts --out-dir work/v20/bundle --log=error >/dev/null
r() { npx remotion render work/v20/bundle V20-WORLD "work/v20/$1.v.mp4" --frames="$2-$3" --codec=h264 --crf=16 --pixel-format=yuv420p --muted --gl=swangle --concurrency="$4" --log=error
  ffmpeg -v error -y -i "work/v20/$1.v.mp4" -ss "$(python3 -c "print($2/60)")" -t "$(python3 -c "print(($3-$2+1)/60)")" -i work/v20/audio/master-audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "work/v20/$1.mp4"; echo "$1 done"; }
case "${1:-N}" in O) r OPEN 0 833 4;; P) r PAPERS 834 1705 4;; N) r NEEDS 1706 3400 4;; E) r END 3368 4019 4;; esac
