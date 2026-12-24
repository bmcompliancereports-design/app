# G. Studio: BACKWARDS (32 s, 1080x1920, 60 fps)

Media is not in the repo. Put the source clips, covers and VO in `public/assets/`, then:

1. `scripts/prebake.sh` bakes the stop-motion and ganache clips
2. `node scripts/capture.js <rates|costing>` captures the live builds to `capture/`; encode each to `public/ui/<name>.v23.mp4` at 60 fps
3. `python3 scripts/audio.py` synthesises the bed and SFX (needs numpy)
4. `scripts/gate1.sh`, `scripts/gate2.sh` write the QA sheets
5. After sign-off, `scripts/master.sh` renders `out/GSTUDIO_BACKWARDS_32S_MASTER_60FPS.mp4`

Preview with `npx remotion studio src/index.ts`.
