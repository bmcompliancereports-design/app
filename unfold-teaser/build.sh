#!/usr/bin/env bash
# Full rebuild: ./build.sh            (END_MODE=launch ./build.sh for the live-URL ending)
# needs: node + playwright chromium, ffmpeg, python3 with numpy scipy opencv-python-headless
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p build/seg out; END_MODE=${END_MODE:-prelaunch}; RANGES="0-160 160-250 250-340 340-600 600-900"
[ -n "${SKIP_RENDER:-}" ] || { python3 src/prep.py; printf '%s\n' $RANGES | xargs -P "${JOBS:-2}" -I{} node src/render.mjs --range {} --end "$END_MODE" --out build/seg/{}.mkv;   # ~3 GB per job
  node src/audio.mjs; python3 src/master.py; }
N=unfold-teaser-4x5; [ "$END_MODE" = launch ] && N=$N-launch
A=build/audio/unfold-teaser-audio-48k24.wav; printf "file 'seg/%s.mkv'\n" $RANGES > build/list.txt
FF="ffmpeg -v error -y"; TAG="-color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 -color_range tv"
$FF -f concat -i build/list.txt -i $A -map 0:v -map 1:a -c copy build/$N-lossless.mkv
CV="scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p"
$FF -i build/$N-lossless.mkv -vf "$CV" -c:v libx264 -profile:v high -preset slow -crf 15 $TAG -c:a aac -b:a 320k -movflags +faststart -t 15 out/$N-60fps-master.mp4 &
$FF -i build/$N-lossless.mkv -vf "select='not(mod(n,2))',setpts=N/30/TB,$CV" -r 30 -c:v libx264 -profile:v high -preset slow -crf 18 $TAG -c:a aac -b:a 256k -movflags +faststart -t 15 out/$N-30fps-fb.mp4 & wait
cp $A out/unfold-teaser-audio-48k24.wav
rm -rf build/qa; mkdir -p build/qa; Q=(); for t in 0.20 1.10 2.20 3.30 4.20 5.10 6.70 7.90 8.90 9.90 10.90 11.90 13.80; do $FF -ss $t -i out/$N-60fps-master.mp4 -vf scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int -frames:v 1 build/qa/t$t.png; Q+=(build/qa/t$t.png); done
python3 src/sheet.py out/qa-keyframe-sheet.png 5 540 "${Q[@]}"
