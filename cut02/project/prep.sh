#!/usr/bin/env bash
# Rebuild the clip frame sequences from the three process clips (natural speed, 30 fps).
# Usage: ./prep.sh <folder holding Graphite-Study.mov, Studio-Painters-3x4.mov, Watercolor-Study-3x4-V2.mp4>
set -e; SRC="$1"; cd "$(dirname "$0")"; mkdir -p assets/seq/{graphite,painter,water}
ffmpeg -v error -y -ss 0.8 -t 2.8 -i "$SRC"/*Graphite-Study*.mov            -vf "fps=30,scale=1080:-2" -q:v 3 assets/seq/graphite/%03d.jpg
ffmpeg -v error -y -ss 0.6 -t 4.1 -i "$SRC"/*Studio-Painters-3x4*.mov       -vf "fps=30" -q:v 3 assets/seq/painter/%03d.jpg
ffmpeg -v error -y -ss 1.0 -t 3.0 -i "$SRC"/*Watercolor-Study-3x4-V2*.mp4  -vf "fps=30" -q:v 3 assets/seq/water/%03d.jpg
echo "graphite $(ls assets/seq/graphite|wc -l) / painter $(ls assets/seq/painter|wc -l) / water $(ls assets/seq/water|wc -l) frames (expect 86/123/90)"
