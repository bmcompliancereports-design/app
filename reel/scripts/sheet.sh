#!/bin/bash
# sheet.sh <dir> <cols> <width> <frames...>: stills tiled into <dir>/s.png
d=$1; c=$2; w=$3; shift 3; SKIP_BUNDLE=1 scripts/stills.sh $d "$@"; cd $d; n=0; in=(); f=""; l=""
for x in "$@"; do in+=(-i f$x.png); f+="[$n]scale=$w:-1[a$n];"; l+="[a$n]"; n=$((n+1)); done
ffmpeg -v error -y "${in[@]}" -filter_complex "$f${l}xstack=inputs=$n:fill=gray:layout=$(python3 -c "print('|'.join(f'{(i%$c)*$w}_{(i//$c)*($w*16//9)}' for i in range($n)))")" s.png
