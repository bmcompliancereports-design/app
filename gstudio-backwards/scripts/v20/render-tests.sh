#!/usr/bin/env bash
# Motion tests with the finished mix at its true position. Work files only; never the final master.
set -euo pipefail
cd "$(dirname "$0")/../.."; mkdir -p work/v20; export NODE_NO_WARNINGS=1
npx remotion bundle src/index.ts --out-dir work/v20/bundle --log=error >/dev/null
r() { npx remotion render work/v20/bundle V20-WORLD "work/v20/$1.v.mp4" --frames="$2-$3" --codec=h264 --crf=16 --pixel-format=yuv420p --muted --gl=swangle --concurrency="$4" --log=error
  ffmpeg -v error -y -i "work/v20/$1.v.mp4" -ss "$(python3 -c "print($2/60)")" -t "$(python3 -c "print(($3-$2+1)/60)")" -i work/v20/audio/master-audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "work/v20/$1.mp4"; echo "$1 done"; }
case "${1:-all}" in O) r NEW_1 0 833 4;; P) r NEW_2 834 1723 4;; W) r NEW_3 3900 4267 4;; A) r TEST_A 0 1057 4;; B) r TEST_B 1058 2039 4;; C0) r TEST_C0 2040 3034 4;; CD) r TEST_CD 3035 3791 4;; D2) r TEST_D2 3792 4433 4;; E) r TEST_E 4434 4919 4;; new) r TEST_A 0 1057 2 & r TEST_C0 2040 3034 2 & wait; r TEST_D2 3792 4433 4;; esac
