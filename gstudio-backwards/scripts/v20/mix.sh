#!/usr/bin/env bash
# Voice is cut only in silence and placed at 1:1: no stretch, pitch, EQ or compression. Only the music ducks.
set -euo pipefail
cd "$(dirname "$0")/../.."; mkdir -p qc/v20
FF="ffmpeg -v error -y"; VOICE=public/assets/audio
len() { ffprobe -v error -show_entries stream=duration_ts -of csv=p=0 "$1"; }
# Three recordings, placed from grid.ts. Each is used from `in` to `out`; both ends must already be silent there.
eval "$(node --experimental-strip-types --no-warnings -e 'import("./src/v20/grid.ts").then(({VO, END}) => { console.log(`N=${END * 800}`); for (const [k, v] of Object.entries(VO)) console.log(`${k}_FILE=${v.file} ${k}_AT=${Math.round(v.from * 800)} ${k}_IN=${Math.round(v.in * 48000)} ${k}_OUT=${Math.round(v.out * 48000)}`); })')"
part() { $FF -i "$VOICE/$2" -ac 2 -af "aresample=48000,atrim=start_sample=$3:end_sample=$4,asetpts=PTS-STARTPTS" -c:a pcm_s24le "work/vo$1.wav"; }
part E "$E_FILE" "$E_IN" "$E_OUT"; part F "$F_FILE" "$F_IN" "$F_OUT"; part D "$D_FILE" "$D_IN" "$D_OUT"
E_END=$((E_AT + $(len work/voE.wav))); F_END=$((F_AT + $(len work/voF.wav))); D_END=$((D_AT + $(len work/voD.wav)))
[ "$E_END" -le "$F_AT" ] && [ "$F_END" -le "$D_AT" ] && [ "$D_END" -le "$N" ] || { echo "recordings overlap: $E_END $F_AT / $F_END $D_AT / $D_END $N"; exit 1; }
# The new take is matched to the old recordings by level only: one constant gain.
lufs() { ffmpeg -hide_banner -nostats -i "$1" -af loudnorm=print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p' | node -pe "+JSON.parse(require('fs').readFileSync(0,'utf8')).input_i"; }
FG=$(node -pe "($(lufs work/voE.wav) - $(lufs work/voF.wav)).toFixed(2)"); echo "new take gain $FG dB"
$FF -i work/voE.wav -i work/voF.wav -i work/voD.wav -filter_complex "[0]adelay=${E_AT}S:all=1[a];[1]volume=${FG}dB,adelay=${F_AT}S:all=1[b];[2]adelay=${D_AT}S:all=1[c];[a][b][c]amix=inputs=3:normalize=0:duration=longest,apad=whole_len=$N,atrim=end_sample=$N" -c:a pcm_s24le work/voiceover.wav
meter() { ffmpeg -hide_banner -nostats -i "$1" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'; }
val() { node -pe "JSON.parse(require('fs').readFileSync(0,'utf8')).$1"; }
V=$(meter work/voiceover.wav)
GAIN=$(echo "$V" | node -pe "const j=JSON.parse(require('fs').readFileSync(0,'utf8'));Math.min(-16-j.input_i,-2-j.input_tp).toFixed(3)")
$FF -i work/voiceover.wav -af "volume=${GAIN}dB" -c:a pcm_s24le work/voiceover-leveled.wav
$FF -i work/v20/audio/music.wav -i work/voiceover-leveled.wav -i work/v20/audio/sfx.wav -filter_complex \
"[1]asplit=2[key][vo];[0][key]sidechaincompress=threshold=0.025:ratio=3.4:attack=15:release=220:knee=4:makeup=1:detection=rms,asplit=2[duck][log];[vo][duck][2]amix=inputs=3:normalize=0:duration=first[m]" \
-map "[m]" -c:a pcm_s24le work/v20/audio/master-mix.wav -map "[log]" -c:a pcm_s24le work/v20/audio/ducked.wav
M1=$(meter work/v20/audio/master-mix.wav); echo "$M1" > qc/v20/loudnorm-pass1.json
# Straight gain to -14 LUFS, or as far as the -1 dBTP ceiling allows. Two-pass loudnorm would switch to its
# dynamic mode here and reshape the narration, so it is used for measurement only.
MG=$(echo "$M1" | node -pe "const j=JSON.parse(require('fs').readFileSync(0,'utf8'));Math.min(-14-j.input_i,-1.1-j.input_tp).toFixed(3)")
$FF -i work/v20/audio/master-mix.wav -af "volume=${MG}dB,apad=whole_len=$N,atrim=end_sample=$N" -ar 48000 -ac 2 -c:a pcm_s24le work/v20/audio/master-audio.wav
meter work/v20/audio/master-audio.wav > qc/v20/loudnorm-pass2.json
[ "$(len work/v20/audio/master-audio.wav)" = "$N" ] || { echo "master audio is not $N samples"; exit 1; }
echo "voice gain $GAIN dB, master gain $MG dB, voice ends at samples $E_END, $F_END, $D_END"
