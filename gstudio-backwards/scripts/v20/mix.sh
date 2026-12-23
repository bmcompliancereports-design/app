#!/usr/bin/env bash
# Voice is laid in at 1:1: no trim, stretch, pitch, EQ or compression. Only the music ducks.
set -euo pipefail
cd "$(dirname "$0")/../.."; mkdir -p qc/v20
N=3936000; VOICE=public/assets/audio; FF="ffmpeg -v error -y"
$FF -i $VOICE/voE_smirk_2.mp3 -ar 48000 -ac 2 -c:a pcm_s24le work/voE.wav
$FF -i $VOICE/voD1rest.mp3 -ar 48000 -ac 2 -c:a pcm_s24le work/voD.wav
len() { ffprobe -v error -show_entries stream=duration_ts -of csv=p=0 "$1"; }
E_END=$((14400 + $(len work/voE.wav))); D_END=$((1992000 + $(len work/voD.wav)))
[ "$E_END" -le 1992000 ] || { echo "voE runs into voD ($E_END)"; exit 1; }
[ "$D_END" -le $N ] || { echo "voD runs past the end ($D_END)"; exit 1; }
$FF -i work/voE.wav -i work/voD.wav -filter_complex "[0]adelay=14400S:all=1[a];[1]adelay=1992000S:all=1[b];[a][b]amix=inputs=2:normalize=0:duration=longest,apad=whole_len=$N,atrim=end_sample=$N" -c:a pcm_s24le work/voiceover.wav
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
echo "voice gain $GAIN dB, master gain $MG dB, voice ends at samples $E_END and $D_END"
