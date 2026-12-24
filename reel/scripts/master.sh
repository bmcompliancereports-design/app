#!/bin/bash
# Picture in three parallel parts, sound once, then joined and loudness-matched to -14 LUFS.
set -e; M=out/GSTUDIO_BACKWARDS_32S_MASTER_60FPS.mp4; B=--browser-executable=/opt/pw-browsers/chromium
mkdir -p out/parts; npx remotion bundle src/index.ts --out-dir out/bundle --log=error
npx remotion render out/bundle Backwards out/mix.wav --codec=wav $B --log=error
for i in 0 1 2; do npx remotion render out/bundle Backwards out/parts/$i.mp4 --frames=$((i*640))-$((i*640+639)) --muted --crf=16 --jpeg-quality=96 --color-space=bt709 --concurrency=2 --offthreadvideo-cache-size-in-bytes=700000000 $B --log=error & p+=($!); done
for x in "${p[@]}"; do wait $x; done
printf "file '%s'\n" 0.mp4 1.mp4 2.mp4 > out/parts/list.txt
ffmpeg -v error -y -f concat -i out/parts/list.txt -i out/mix.wav -map 0:v -map 1:a -c:v copy -af "volume=4.7dB,aresample=192000,alimiter=limit=0.83:level=false:attack=2:release=60,aresample=48000,atrim=end=32" -c:a aac -b:a 320k -movflags +faststart $M
ffmpeg -v error -y -i $M -vf scale=270:480 -c:v libx264 -crf 20 -c:a aac out/qa_mobile_preview.mp4
echo MASTER_DONE
