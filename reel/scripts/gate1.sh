#!/bin/bash
# Gate 1: 0.5 s contact strips for every recording whose startFrom is locked.
A=public/assets; mkdir -p out/gate1
s(){ ffmpeg -v error -y $2 -i "$1" -vf "fps=2,scale=$4:-2,drawtext=text='%{pts\:flt}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black,tile=$5" -frames:v 1 out/gate1/$3.png & }
s $A/Studio-Painters-3x4.mp4 "" studio-painters 240 7x3
s $A/showcases_joined.mp4 "-t 32.2" pulo-sereno 300 8x9
s $A/showcases_joined.mp4 "-ss 32.2" laundrylane 300 8x7
ffmpeg -v error -y -i public/ui/costing.mp4 -vf "select='not(mod(n,10))',scale=400:-2,tile=5x3" -frames:v 1 out/gate1/batchcraft-live-capture.png &
wait
