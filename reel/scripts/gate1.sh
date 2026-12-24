#!/bin/bash
# Gate 1: 0.5 s contact strips for every recording whose startFrom is locked.
A=public/assets; mkdir -p out/gate1
s(){ ffmpeg -v error -y $2 -i "$1" -vf "fps=2,scale=$4:-2,drawtext=text='%{pts\:flt}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black,tile=$5" -frames:v 1 out/gate1/$3.png & }
s $A/bons_painting.mov "" bons_painting 200 8x2
s $A/laptop_red.mov "" laptop_red 200 7x1
s $A/laptop_vision.mov "" laptop_vision 200 6x1
s $A/written_word_laptop.mp4 "" written_word_laptop 200 10x3
s $A/mernels_store.mp4 "" mernels_store 300 6x2
s $A/showcases_joined.mp4 "-ss 32.2" laundrylane 300 8x7
wait
s public/ui/rates.v23.mp4 "" pulo-live-capture 300 6x1
s public/ui/costing.v23.mp4 "" batchcraft-live-capture 400 6x1
wait
