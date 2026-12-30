# Hybrid commercial: how it is built

1. `npx remotion render` draws only the two locked ends (f0-671, f1874-2099) into `out/locked/`. Georgia is licensed, so it stays out of git: put `Georgia.TTF` and `Georgiai.TTF` in the folder named by `FONT` and embed them in `src/georgia.local.json`.
2. `cap.js` captures the live Habí site (guest "Ninang Cora", 3 seats). The cord's free end is pinned to the tracked fingertip.
3. `track.py`, `tip.py`, `tmap.py` track the phone glass and the fingertip in `assets/live/shot3_swipe.mp4`.
4. `prep.py` cuts the hands, the clasp and the clean velvet under it. `ui.js` draws the chat and the confirmation card.
5. `hybrid.py still <frames>` checks frames, `hybrid.py clip <a> <b> <out>` renders a range. `SRC`, `UP`, `FONT` and `LOCK` at the top of the file name the working folders.

Audio: `assets/audio_master.wav`, muxed without any processing.

v5 (debug and patch pass): `prep2.py` builds the hand-free phone plate and the moving hand cutout, `cap2.js` captures the Habí cloth halves and the cord as separate layers, and `ui2.js` draws the dark confirmation card. Check stills are in `out/v5-stills/`.

## v6
Three real takes on green (`assets/live/v6-scene1..3.mp4`) replace the still-based phone shots.
`v6/trk*.py` track the display, `v6/up5.py` upscales the plates (Real-ESRGAN general x4v3, halved to 2x), `v6/tip3.py` follows the fingertip,
`v6/cap6.js` recaptures the live cord and loom to match it, `v6/hybrid6.py` composites and renders. Audio is `assets/audio_final.wav` (voice, music, foley).
