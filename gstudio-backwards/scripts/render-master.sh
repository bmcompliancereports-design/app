#!/usr/bin/env bash
# Final: refuses to run unless preflight passes. --draft: labelled review cut in work/, never in out/.
set -euo pipefail
cd "$(dirname "$0")/.."
DRAFT=false; OUT=out/GSTUDIO_BACKWARDS_MASTER_V11_9x16_60FPS.mp4
if [ "${1:-}" = "--draft" ]; then DRAFT=true; OUT=work/GSTUDIO_BACKWARDS_REVIEW_DRAFT.mp4; else node scripts/preflight.mjs; fi
[ -f work/master-audio.wav ] || bash scripts/mix-audio.sh
npx remotion render src/index.ts GSTUDIO-BACKWARDS-V11 work/master-visual.mp4 --codec=h264 --crf=16 --pixel-format=yuv420p --muted --concurrency="${CONCURRENCY:-4}" --props="{\"draft\":$DRAFT}" --log=error
ffmpeg -v error -y -i work/master-visual.mp4 -i work/master-audio.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart "$OUT"
node scripts/validate-master.mjs "$OUT"
