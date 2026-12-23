# G. STUDIO. BACKWARDS: Master V1.1

**Current film: V23**, 82 s (scripts and config keep the `v20` folder name). Before the first render, run `bash scripts/v20/extract-showcase.sh`, `node scripts/v20/build-sheets.cjs` and `python3 scripts/v20/build-acts.py`. Then run `bash scripts/v20/render-final.sh`; it stops if any check fails. It copies the approved V21 sound from `work/v23/approved-audio.m4a` without re-encoding; the scripts that made that score are in commit `aa2cbee`, and the 67-second V22 is in `5de1347`. See `EDL_V23.json` for the cut and `QC_REPORT_V23.md` for results and known limits. The `*_V20.json` files describe older cuts. The sections below describe V1.1, whose superseded footage now sits in `work/superseded/`, so V1.1 no longer renders without restoring it.


Deterministic Remotion + FFmpeg build. 1080x1920, 60 fps, 4,920 frames, 82.000 s.

**The idea:** person first, screen last. No cover floats as a landscape card. Each is re-cut for a phone held upright: its real headline and its real hero image as full-width bands.

## Build

```bash
npm ci
npx tsc --noEmit
node scripts/build-crops.mjs         # cover crops -> src/config/resolved-assets.json
node scripts/prepare-media.mjs       # 60 fps conforms -> public/intermediates
node scripts/generate-audio.mjs      # original score and effects, fixed seed
bash scripts/mix-audio.sh
node scripts/inspect-references.mjs
node scripts/preflight.mjs           # must print PASS
node scripts/render-stills.mjs
bash scripts/render-master.sh        # refuses to run unless preflight passes
```

`bash scripts/render-master.sh --draft` writes a labelled review cut to `work/`. It never writes to `out/`.

## Source media

This repository is public, so client media, footage and voice-over are git-ignored. Put them in `public/assets/` using the paths in `src/config/shots.ts`. `qc/asset-report.json` lists each file with its SHA-256.

| Project path | Supplied as | How it was matched |
|---|---|---|
| `opening/clip01_gstudio_v3.mp4` | `CLIP_04_GSTUDIO.mp4` | 676 frames at 60 fps, content |
| `opening/clip03_painter_back.mp4` | `CLIP_05.mp4` | 600 frames, content, the lower-right sparkle described in the locked sequence |
| `editorial/*-approved.png` | `*-approved-CLEAN.jpg` | Newest corrected versions. The FINAL files carry stock watermarks and typos |
| `brand/gstudio-wordmark.svg` | built here | No vector was supplied. Archivo Bold was the best match of 26 families against the mark in clip 01; spacing measured from the same frame |

Run `node scripts/preflight.mjs` for the current list of missing or short files.

## Decisions that differ from the directive

- **Laptop click:** frame 38, not 29. The hand is not on screen until 38.
- **Wordmark:** the mark on screen in clip 01 is `G. STUDIO`, with the vermilion dot after the G and none at the end. The lockup follows it.
- **BACKWARDS.:** 168 px, fitted inside the 888 px limit.
- **Loudness:** straight gain only. The narration's peaks reach the -1 dBTP ceiling before the mix reaches -14 LUFS, and going further would need limiting or loudnorm's dynamic mode, which reshapes the voice.
- **Showcase recordings:** 910x512 sources, so they run as full-width bands. Filling the frame height would enlarge them 3.75x.
- **Rim light:** off. Over full-width crops it reads as a scan line.
- **Clip 03 sparkle:** still visible after the specified 1.07 crop. Not patched.
- **Masked entrances** open from the background colour, as the layer stacks specify, so each starts with a few near-black frames.

## Match cuts

Villa Solara to Pulo Sereno (frame 3528) uses the same band split and the same headline position. No other match cut is claimed.

## References

Measured in `qc/reference-analysis.json`. They informed crops and motion only. No fidelity is claimed.

- **REF_01:** two cuts in the first 1.2 s, then one locked frame. Motion happens inside the screen.
- **REF_02:** no hard cuts. One centred window; pages rise from below.
- **REF_03:** a background cut every 2.33 s behind sliding full-width strips. This is the source of the band layout.
