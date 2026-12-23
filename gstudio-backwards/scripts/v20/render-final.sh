#!/usr/bin/env bash
# The 82-second film. The sound is the approved V21 track, copied without re-encoding. Checks run first; the file is measured before it reaches out/.
set -euo pipefail
cd "$(dirname "$0")/../.."; export NODE_NO_WARNINGS=1; mkdir -p out work/v20 qc/v23
NAME=${1:-GSTUDIO_BACKWARDS_MASTER_V23_9x16_60FPS.mp4}; X="node --experimental-strip-types"
npx tsc --noEmit; $X scripts/v20/verify-quiet.mjs; $X scripts/v20/verify-camera.mjs > work/v20/camera.log
npx remotion bundle src/index.ts --out-dir work/v20/bundle --log=error >/dev/null
npx remotion render work/v20/bundle V20-WORLD work/v20/final.v.mp4 --codec=h264 --crf=16 --pixel-format=yuv420p --muted --gl=swangle --concurrency=4 --log=error
ffmpeg -v error -y -i work/v20/final.v.mp4 -i work/v23/approved-audio.m4a -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart "work/v20/$NAME"
python3 scripts/v20/scan.py "work/v20/$NAME" 0 qc/v23/scan.json &
node scripts/validate-master.mjs "work/v20/$NAME" qc/v23/final-report.json 4920; wait
mv "work/v20/$NAME" "out/$NAME"; echo FINAL_OK
