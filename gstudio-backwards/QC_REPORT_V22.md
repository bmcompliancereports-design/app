# QC report, V22 final

`out/GSTUDIO_BACKWARDS_MASTER_V22_9x16_60FPS.mp4`. Raw results are in `qc/v20/` and `qc/v20-camera.json`. `QC_REPORT_V21.md` describes the previous, 82-second cut.

| Check | Result |
|---|---|
| Format | 1080x1920, 60 fps constant, 4,020 frames, 67.000 s, H.264, Rec.709, AAC 48 kHz |
| Full decode | No errors |
| Second half, 1706-3368 | The 38 works align to the G with 0 px error from the viewpoint; every caption word is up for at least 19 frames; the camera passes through nothing |
| Beat | All 101 kicks sit on the 128 BPM grid; 98 attacks found within about 1 ms, 3 masked |
| Narration joins | All six ends of the three recordings are below -60 dB |
| Ducking | 11.0 dB median under the voice |
| Silence 3368-3395 | Music and effects are digital zero |
| Loudness | -16.43 LUFS, -1.10 dBTP |
| Repeat render | Sampled stills are identical |

The scan flags jumps outside the cut list at 308-317 (white flash in the supplied clip), 787-832 (fast push-in in 24 fps footage) and 3578 (cake footage). It reports 3365-3533 as still because the dot and the thin line move too few pixels to register. Reviewed as contact sheets of the motion test and of the final. Not listened to by ear.

## Changed since V21

- Everything after "even flowcharts" is new, up to the cake. The film is 900 frames shorter: exactly 32 beats, so the opening keeps its place on the grid.
- Narration: the first recording is cut in silence after "even flowcharts"; a new take runs from 2022; the last line of the third recording follows from 3390. The new take has one constant gain of -0.90 dB. Nothing is stretched, pitched, equalised or compressed.
- Newsletters, infographic and flowchart now appear while each is named.
- One room per spoken line, opened from the red dot. The covers form the G from a single viewpoint.
- Removed: corridor of essays, ring, cascade and drum galleries, wall of moving work, and the word BACKWARDS.

## Known limits

- Painter clips are 24 fps and carry a small sparkle at the lower right.
- The storefront clip is 672x448 and looks soft.
- The renderer sometimes captures a frame before it is painted, about one in several hundred. V21 has five such frames (9, 39, 50, 239, 781). V22 was compared frame by frame against V21 and the motion test; no late frame was found. The 270 frames changed after the test had no second render, so they were checked for repeated or skipped steps instead. A future render needs the same comparison.
