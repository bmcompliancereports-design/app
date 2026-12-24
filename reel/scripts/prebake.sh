#!/bin/bash
# Bakes the 15 fps graphite, constant-60 copies of the phone recordings, and the ganache fitted to its 78-frame slot.
A=public/assets; X="-an -c:v libx264 -g 10 -pix_fmt yuv420p"
ffmpeg -v error -y -i $A/Graphite-Study.mp4 -vf "fps=15,setpts=PTS/1.45" -an -c:v libx264 -crf 16 -pix_fmt yuv420p $A/graphite_15fps.mp4 &
for f in laptop_red laptop_vision bons_painting; do ffmpeg -v error -y -i $A/$f.mov -vf fps=60 $X -crf 13 $A/$f.cfr.mp4 & done
ffmpeg -v error -y -i $A/Ganache-Macro.mp4 -vf "setpts=PTS*78/58,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir,tpad=stop_mode=clone:stop_duration=1" -t 1.34 $X -crf 12 $A/Ganache-Macro.fit.mp4 &
wait
