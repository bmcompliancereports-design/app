# Unfold: 15 s launch teaser (4:5)

G. Studio series teaser. 1080 × 1350, 60 fps, 900 frames, every frame a pure function of `t = frame / 60`.

| Deliverable (`out/`) | |
|---|---|
| `unfold-teaser-4x5-60fps-master.mp4` | H.264 High, CRF 15, AAC 320k |
| `unfold-teaser-4x5-30fps-fb.mp4` | 30 fps feed delivery (every second master frame) |
| `unfold-teaser-audio-48k24.wav` | 48 kHz / 24-bit mix |
| `qa-keyframe-sheet.png` | the 13 contract keyframes, taken from the encoded master |

```
./build.sh                       # plates → frames → audio → encode → QA sheet
END_MODE=launch ./build.sh       # last line becomes "Seven pieces. unfold-gstudio.vercel.app"
node src/render.mjs --stills 4.2,9.9 --dir /tmp/look   # check single frames
python3 src/qa.py                # acceptance checks on the encoded files
```

- `src/timeline.js` holds the timeline, easings, colours and every act. `src/prep.py` separates the layers from the seven
  originals in `assets/`. `src/audio.js` is the foley and harmonic bed; `src/master.py` sets loudness.
- A lossless FFV1 master is written to `build/` (not committed).
- The optional extended cut (Habí, Hardin, Amalfi gestures) is not built.
