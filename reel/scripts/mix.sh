#!/bin/bash
# Renders the raw mix and levels it to -14 LUFS as public/sfx/master.wav, which the composition plays.
npx remotion render src/index.ts Mix out/mix.wav --codec=wav --log=error
ffmpeg -v error -y -i out/mix.wav -af "volume=4.7dB,aresample=192000,alimiter=limit=0.83:level=false:attack=2:release=60,aresample=48000,atrim=end=32" -c:a pcm_s16le public/sfx/master.wav
