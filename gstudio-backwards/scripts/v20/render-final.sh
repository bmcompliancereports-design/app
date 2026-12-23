#!/usr/bin/env bash
# Final film. Every check must pass before a frame is rendered, and the finished file is measured before it reaches out/.
set -euo pipefail
cd "$(dirname "$0")/../.."; export NODE_NO_WARNINGS=1; mkdir -p out work/v20
NAME=GSTUDIO_BACKWARDS_MASTER_V20_9x16_60FPS.mp4; X="node --experimental-strip-types"
npx tsc --noEmit
$X scripts/v20/generate-music.mjs; bash scripts/v20/mix.sh; python3 scripts/v20/verify-beats.py
$X scripts/v20/verify-camera.mjs > work/v20/camera.log; $X scripts/v20/check-wordmark.mjs; $X scripts/v20/build-docs.mjs; node scripts/v20/build-manifest.mjs
npx remotion bundle src/index.ts --out-dir work/v20/bundle --log=error >/dev/null
npx remotion render work/v20/bundle V20-WORLD work/v20/final.v.mp4 --codec=h264 --crf=16 --pixel-format=yuv420p --muted --gl=swangle --concurrency=4 --log=error
ffmpeg -v error -y -i work/v20/final.v.mp4 -i work/v20/audio/master-audio.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart "work/v20/$NAME"
python3 scripts/v20/scan.py "work/v20/$NAME" 0 qc/v20/scan.json &
node scripts/validate-master.mjs "work/v20/$NAME" qc/v20/final-report.json; wait
mv "work/v20/$NAME" "out/$NAME"; echo FINAL_OK
