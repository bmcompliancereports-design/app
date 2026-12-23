#!/usr/bin/env bash
# Cuts the source windows of the Quiet Precision edit into stills. File number = source frame. Colours are converted for JPEG so they match the recordings.
set -euo pipefail
cd "$(dirname "$0")/.."
M="scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj444p"
x() { mkdir -p "public/intermediates/$2"; ffmpeg -v error -y -i "public/assets/$1" -vf "trim=start_frame=$3:end_frame=$(($4 + 1)),$M" -fps_mode passthrough -start_number "$3" -q:v 2 "public/intermediates/$2/%04d.jpg"; }
s() { x "showcase60/$1-Showcase.mp4" "q60/$1" "$2" "$3"; }
s BatchCraft 0 200 & s Pulo-Sereno 0 210 & s Pulo-Sereno 636 806 & s LaundryLane 0 216 & wait
s KP-Quest 144 430 & s LaundryLane 500 696 & s LaundryLane 1110 1300 & wait
x art/Studio-Painters-3x4.mp4 quiet/studio 0 299 & x art/Watercolor-Study-3x4-V2.mp4 quiet/water 0 167 & x art/Graphite-Study.mp4 quiet/graphite 0 167 & x v20/CLIP_04.mov quiet/laptop 430 466 & wait
