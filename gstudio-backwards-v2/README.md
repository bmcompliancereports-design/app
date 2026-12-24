# G. Studio "Backwards", 32 s, V2

Remotion composition, 1080×1920, 60 fps, 1920 frames, silent. The film is a bound book: pages turn between ivory and carbon on one 28 px sheet.

- `src/system.tsx`: grid, type, paper, movement primitives
- `src/Film.tsx`: the timeline and every scene
- `tools/prep.py WORK_DIR SCENE`: cuts, stabilises and upscales the original assets into `public/`
- `tools/paint.py`: canvas grain and wet paint for the painting shot (called by `prep.py`)
- `tools/fonts.py`: freezes the fonts into `public/fonts/`
- `tools/grain.py`: makes the grain tiles in `public/`
- `tools/render.sh`: renders the master (four ranges in parallel, joined losslessly)
- `tools/measure.py`, `tools/verify.py`: the measurements in the QA report

```
npm install && python3 tools/fonts.py     # needs fonttools, brotli
npm run studio                            # needs public/ media
npm run render
```

`public/` media and `out/` are not in the repository.
`remotion.config.ts` points at a local Chromium; change that path for your machine.

Source assets (by name): Graphite-Study, laptop_red, laptop_vision, written_word_laptop, bons_painting, kp_quest_new, Ganache-Macro, mernels_store; covers for Pulo Sereno, BatchCraft, Saligan, Citizen's Charter, LaundryLane, Atelier Book, BuildQuote, Jukebox, Bantay; three essay images; the original 32 s master.

## V21
- `src/arts/`: the arts sequence (`ArtEditorialSequence`, `NewspaperHeadline`, `ArtworkMatchCut`, `AwardRecognition`, `PaperEdgeReveal`) and its shared geometry (`registration.ts`)
- `tools/art.py WORK_DIR`: builds its images from the supplied newspaper page, the club announcement and two site captures
- `tools/render_arts.sh`: renders F420–F629 alone. `tools/registration.py VIDEO FIRST_FRAME WORKDIR`: checks the match cut and the holds
- Results: `GSTUDIO_BACKWARDS_V21_QA.md`

## V2.2
- One continuous movement: every transition takes over an edge, rectangle or line from the scene before it
- `tools/transitions.py MASTER SHEET.jpg PREVIEW.mp4`: five frames around each boundary, a transitions-only preview, and a stall check
- `tools/audio.py VOICE.mp3 ORIGINAL_MIX.wav OUT.wav`: places the untouched voice and the original music (needs soundfile, scipy, ffmpeg)
- Results: `GSTUDIO_BACKWARDS_V22_QA.md`

## V2.3
- 36 s, 2160 frames: voice and scenes at natural speed
- Results: `GSTUDIO_BACKWARDS_V23_QA.md`

## V2.4
- New painting clip, off-white surfaces: `tools/grade.py UNGRADED_DIR` (always from the ungraded files)
- Results: `GSTUDIO_BACKWARDS_V24_QA.md`

## V2.5
- Works on the wall and the moving BatchCraft site: `tools/wall.py WORK_DIR`, `src/arts/ArtWall.tsx`
- Results: `GSTUDIO_BACKWARDS_V25_QA.md`

## V2.6
- Client cut, four backgrounds, music without the voice: `src/Cut.tsx`, `src/Place.tsx`, `tools/music.py`
- Render: `tools/render.sh OUT png Cut 2076`
- Results: `GSTUDIO_BACKWARDS_V26_QA.md`

## V2.7
- Camera path `src/camera.ts`, cut `src/Cut.tsx`
- Render: `tools/render.sh CUT png Cut 2076`, `tools/render.sh SUB jpeg Sub 3008` (both with `CRF=8`), then `tools/blur.py CUT SUB OUT`
- Compositions of earlier versions are in the git history
- Results: `GSTUDIO_BACKWARDS_V27_QA.md`

## V2.8
- V2.7 picture; voice after one ElevenLabs Voice Isolator pass, then `tools/music.py`
- Results: `GSTUDIO_BACKWARDS_V28_QA.md`

## V2.9
- V2.7 picture; new reading in the client's cloned voice: `tools/lines.py READING.wav OUT.wav`, then `tools/music.py`
- Results: `GSTUDIO_BACKWARDS_V29_QA.md`
