# G. Studio: BACKWARDS (32 s, 1080x1920, 60 fps)

Media is not in the repo. Put the source clips, covers and VO in `public/assets/`, then:

1. `scripts/prebake.sh` bakes the stop-motion and ganache clips
2. `node scripts/capture.js <rates|costing>` captures the live builds to `capture/`; encode each to `public/ui/<name>.v23.mp4` at 60 fps
3. `python3 scripts/audio.py` synthesises the bed and SFX (needs numpy)
4. `scripts/gate1.sh`, `scripts/gate2.sh` write the QA sheets
5. `scripts/master.sh` bakes the painter plate, levels the mix and renders `out/GSTUDIO_BACKWARDS_FINAL.mp4` (needs opencv-python-headless)
6. `python3 scripts/measure.py <video>` reports flow, geometry and contrast

Preview with `npx remotion studio src/index.ts`.
