#!/bin/bash
# Gate 2: 12 spot-check stills and the 4x3 contact sheet.
F="115 160 255 360 520 700 960 1140 1420 1550 1620 1840"
scripts/stills.sh out/qa $F
i=(); n=0; f=""; l=""
for x in $F; do i+=(-i out/qa/f$x.png); f+="[$n]scale=540:960[a$n];"; l+="[a$n]"; n=$((n+1)); done
ffmpeg -v error -y "${i[@]}" -filter_complex "$f${l}xstack=inputs=12:layout=$(python3 -c "print('|'.join(f'{c*540}_{r*960}' for r in range(3) for c in range(4)))")" out/qa_contact_sheet.png
ffmpeg -v error -y -i out/qa_contact_sheet.png -vf scale=1080:1440:flags=lanczos out/qa_mobile_preview.png # 270x480 per frame
