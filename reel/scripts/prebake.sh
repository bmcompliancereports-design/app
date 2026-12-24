#!/bin/bash
# Bakes the stop-motion look and fits the two short ganache clips to their slots.
A=public/assets; X="-c:v libx264 -crf 12 -g 10 -pix_fmt yuv420p"; MC="minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir,tpad=stop_mode=clone:stop_duration=1"
b(){ ffmpeg -v error -y -i $A/$1.mp4 -an -vf "$2" $4 $X $A/$1.$3.mp4 & }
b Graphite-Study "fps=15,setpts=PTS/1.45,fps=60" post
b Watercolor-Study-3x4-V2 "fps=15,setpts=PTS/1.40,fps=60" post
b Ganache-Macro "setpts=PTS*78/58,$MC" fit "-t 1.34"
b Ganache-Flash "setpts=PTS*55/23,$MC" fit "-t 1"
ffmpeg -v error -y -ss 1 -i $A/Graphite-Study.mp4 -frames:v 1 -q:v 2 $A/Graphite-Still.jpg &
wait
