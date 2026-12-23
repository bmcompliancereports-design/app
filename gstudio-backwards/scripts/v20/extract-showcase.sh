#!/usr/bin/env bash
# Cuts the four 1920x1080, 60 fps website recordings into stills, only inside the allowed windows. File number = source frame. The matrix is converted for JPEG, so colours match the recording.
set -euo pipefail
cd "$(dirname "$0")/../.."
x() { mkdir -p "public/intermediates/q60/$1"; ffmpeg -v error -y -i "public/assets/showcase60/$1-Showcase.mp4" -vf "trim=start_frame=$2:end_frame=$(($3 + 1)),scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj444p" -fps_mode passthrough -start_number "$2" -q:v 2 "public/intermediates/q60/$1/%04d.jpg"; }
x BatchCraft 216 576; x BatchCraft 984 1152; x BatchCraft 1212 1440
x LaundryLane 504 696; x LaundryLane 828 972; x LaundryLane 1116 1296
x Pulo-Sereno 432 576; x Pulo-Sereno 1140 1404
x KP-Quest 144 372; x KP-Quest 888 1056; x KP-Quest 1080 1296
