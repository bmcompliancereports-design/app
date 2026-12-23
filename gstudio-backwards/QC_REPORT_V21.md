# QC report, V21 final

`out/GSTUDIO_BACKWARDS_MASTER_V21_9x16_60FPS.mp4`. Raw results are in `qc/v20/` and `qc/v20-camera.json`. `QC_REPORT_V20.md` describes the previous cut.

| Check | Result |
|---|---|
| Format | 1080x1920, 60 fps constant, 4,920 frames, 82.000 s, H.264, Rec.709, AAC 48 kHz |
| Full decode | No errors |
| Camera, 1706-4268 | Docks and boundaries pass; no planes cross; the camera passes through nothing. The new scenes were checked by eye, not by this script |
| Beat | All 132 kicks sit on the 128 BPM grid; 131 attacks found within about 1 ms, 1 masked |
| Ducking | 11.0 dB median under the voice |
| Silence 4268-4295 | Music and effects are digital zero. Narration is not muted |
| Loudness | -16.39 LUFS, -1.11 dBTP |
| Repeat render | Sampled stills are identical |

The scan flags jumps outside the cut list at 308-317 (white flash in the supplied clip), 782-832 (fast push-in in 24 fps footage) and 4478 (cake footage). Reviewed as motion samples of the new scenes and one frame per second of the final. Not listened to by ear.

## Changed since V20

- **0-595** follows REF_01's cut order: two laptop angles, a hand, a zoom into the screen, then a locked window. The laptop shots and room come from GSTUDIO_v3; the window plays Clip 04, flattened from its laptop screen.
- **595-834** painter, cut to 4 seconds. **834-1087** four artworks.
- **1087-1537** papers, ending on the award article. **1537-1706** portrait.
- **2490-2790** essays replace repeated covers. **3942-4195** wall of work replaces the second BuildQuote and cascade looks, so the earlier 174-frame BuildQuote target no longer applies.
- Essay pages are the founder's published text, newly typeset. The site's essay photographs are by other photographers and are not used.

## Known limits

- Painter clips are 24 fps and carry a small sparkle at the lower right.
- The storefront clip is 672x448 and looks soft.
- During the Pulo Sereno recording, the cover below it is cropped at the left edge.
- The three-column papers repeat some titles.
