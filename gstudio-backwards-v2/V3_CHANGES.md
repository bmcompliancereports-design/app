# V3 changes

The V2 QA report describes V2. These are the differences, measured on the V3 master unless noted.

## Layout and script
- `DROP = 4` units (112 px) in `src/system.tsx` lowers every plate, caption, rule and type page. The plate now starts at y = 280; the caption baseline is y = 1568, leaving about 340 px below it.
- Script is Newsreader semi-bold, centred. Words flagged `w()` in `src/Film.tsx` are bold italic vermilion `#E03A1E`. On the opening sketchbook the vermilion is deepened to `#B02A12` so it stays readable.
- Contrast: ink 17:1 (9.7:1 on the sketchbook). Vermilion 3.8:1 on ivory, 4.5:1 on carbon, 3.2:1 on the sketchbook. That passes WCAG AA for large bold type (3:1), not the audit's 7:1.

## Painting (f360–509), `tools/paint.py`
- The source window starts 14 frames later, so more of the shot is brush on canvas. Playback speed is unchanged.
- Paint is deposited along the brush tip, which was read by hand from the footage at every 15 fps step.
- Canvas texture, paint and bleeding are applied only where canvas is visible. Before JPEG encoding, the largest change to any pixel outside that matte is 0.
- The strokes are simulated, not filmed. Everything is seeded (`SEED = 1947`), so renders repeat exactly.

## Checks
1080×1920, 60/1, 1920 decoded frames, 32.000 s, yuv420p, 0 audio streams in the master. All 25 script lines sit on the 28 px grid. Painting canvas drift 0.02 px. Mean motion figures are essentially those of V2, including the misses.
The `WITH_AUDIO` file adds the original master's audio, copied without re-encoding.
