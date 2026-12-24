# G. Studio "Backwards" 32 s: V2 master, QA report

Every number marked *measured* was read from the decoded, delivered MP4 by `tools/measure.py`, `tools/verify.py` or ffprobe. Anything seen by eye is marked *visual judgment*. Frames are 0-based.

## 1. Result

| Requirement | Required | Measured | |
|---|---|---|---|
| Width × height | 1080 × 1920 | 1080 × 1920 | pass |
| Frame rate | 60/1 | 60/1 (r and avg) | pass |
| Frames | 1920 | 1920 (decoded and counted) | pass |
| Duration | 32.000 s | 32.000000 s | pass |
| Pixel format | yuv420p | yuv420p | pass |
| Audio streams | 0 | 0 | pass |

**Not every audit target was met.** The main miss is mean optical flow (0.45–0.8 px/frame): only 3 of 17 scenes land inside it (§7). The others are in §12.

The build brief arrived with sections 1–16 missing (only the end of 17, and 18–20). The audit's correction list was used as the specification in their place. Anything required only in the missing sections has not been checked.

## 2. Original source encoding (measured)

| | File attached to the request | Master found in Drive |
|---|---|---|
| Video | H.264 Main, **720 × 1280**, 60/1, 1920 frames, 2.25 Mbps | H.264, 1080 × 1920, 60/1, 1920 frames, about 52 Mbps |
| Audio | AAC-LC, 44.1 kHz, 1381 packets | AAC, 1501 packets |
| Matches the audit | No | Yes |

The attachment is a compressed copy. The Drive master is the "original" in all comparisons below.

## 3. Original asset inventory and reconstruction status

| V2 frames | Asset | Native size | Status in V2 |
|---|---|---|---|
| 0–157 | Pencil drawing clip | 864 × 1536, 24 fps | Original clip, upscaled about 1.3×; time-lapsed (3 source frames per 4-frame hold) |
| 158–269 | Laptop clips, red and grey | 1080 × 1920 | Original clips, 0.88×; screen change rebuilt as a push |
| 270–329 | Three essay images | ~210–310 px crops | Original images, **upscaled about 1.3–1.7×**; titles reset as live type |
| 330–359 | "Written Word" laptop clip | 464 × 832 | Original clip, **upscaled about 2.1×** |
| 360–509 | Painting clip | 720 × 1280, 24 fps | Original clip, upscaled about 1.4×; canvas-locked |
| 510–539 | Pulo Sereno cover | 2880 × 1620 | Original |
| 540–674 | Pulo Sereno page | *original missing* | **Reconstructed** from the original master's pixels |
| 675–719 | BatchCraft cover | 2880 × 1620 | Original |
| 720–869 | BatchCraft "Every gram" page | *original missing* | **Recovered** from the original master's pixels |
| 870–959 | Saligan and Citizen's Charter covers | 2880 × 1620 | Original |
| 960–1109 | KP Quest clip | 1280 × 720, 24 fps | Original clip; top panel 0.76×, lower panels upscaled about 1.4× |
| 1110–1259 | LaundryLane, Atelier Book, BuildQuote, Jukebox, Bantay covers | 2880 × 1620 (BuildQuote 1672 × 941) | Original |
| 1530–1589 | Ganache clip | 1080 × 1920, 30 fps | Original |
| 1590–1769 | Mer-Nel's store clip | 672 × 448, 24 fps | Original clip, **upscaled about 2.8×** |

Upscaling is Lanczos plus light sharpening. No AI upscaling or generated imagery was used.

## 4. Missing original assets

- **Composition source of the 32 s film.** An older 30 fps project exists but is a different cut. V2 is a new Remotion composition, not a patch of the original.
- **Pulo Sereno tall page capture (f540–674).** Restitched from 34 scroll positions in the master. It carries one extra compression generation.
- **BatchCraft page capture (f720–869).** Cropped from the master. The bottom ~140 px of the plate is a plain navy extension, because the original has a caption over that area.
- **LaundryLane pricing screen.** Not found. Its cover is used.
- **Fonts of the original.** Replaced with Source Serif 4 and Archivo (both open licence).

## 5. Corrections implemented

The idea: *the film is a bound book*. Each scene cut turns a page between ivory `#F1EDE5` and carbon `#050505` on one 28 px sheet (f330 and f1260 continue on the same carbon paper).

| Audit item | V2 |
|---|---|
| 1. Crossfades on the laptop | Removed. 11-frame push inside the screen, opacity 1 |
| 2. Razor wipes | 6 frames each, vertical, 2 px edge, bezier(0.7, 0, 0.3, 1) |
| 3. Bezel lock at f210 | Kept (§9) |
| 4. 18-frame counter-motion settle | On every image plate **except f210**, where it would break the bezel lock; on f1770 as the sheet itself. The kinetic page (f1260) draws its rules in instead |
| 5, 6. 28 px hairline grid, 4↔8 px drift, dy = 0 | Whole film after f158; full ruled field on type pages |
| 7. Hold breathing | One 16-frame, ~2 px breath in f1356–1372, 1502–1518 and 1880–1896. **Not added at f1282–1305** |
| 8. Type | 0.8 em → 0.02 em tracking on display words, baseline-masked reveals, 28 px baselines, no red caption text |
| 9. Painting | Canvas locked, luminance flat, 15 fps with grain refreshed every 2 frames |
| 10. Linear ramps on KP Quest and Mer-Nel's | Stabilised (§9) |
| 11. One-frame paper inversions | §9 |
| 12. Audio | No stream |

Added beyond the audit: the ruled sheet feeds like a typewriter platen in f1260–1529, so each line prints at the same height (baseline 924) and the paper carries it up.

## 6. Frame-range verification (measured)

Mean luminance on the two frames either side of each page change. A clean cut has no intermediate frame.

| cut | n−2 | n−1 | n | n+1 |
|---|---|---|---|---|
| 210 | 30.6 | 30.6 | 144.1 | 144.1 |
| 270 | 142.5 | 142.5 | 18.1 | 18.2 |
| 360 | 22.9 | 23.0 | 175.1 | 175.1 |
| 510 | 169.0 | 169.0 | 32.0 | 32.0 |
| 540 | 32.5 | 32.5 | 195.6 | 195.7 |
| 675 | 203.5 | 203.5 | 20.6 | 20.6 |
| 720 | 20.0 | 20.0 | 122.3 | 122.3 |
| 870 | 145.3 | 145.3 | 94.5 | 94.6 |
| 960 | 122.8 | 122.8 | 218.0 | 218.0 |
| 1110 | 186.3 | 186.3 | 25.5 | 25.5 |
| 1530 | 9.3 | 9.3 | 126.5 | 126.6 |
| 1590 | 124.9 | 124.9 | 28.0 | 28.1 |
| 1770 | 40.6 | 40.6 | 237.1 | 237.1 |

f330 and f1260 stay on carbon by design. f158 and f923 are the wipes (§9).

## 7. Motion, before and after (measured)

Audit protocol: half-size grayscale, Farneback flow in full-resolution px/frame, MAD on median-filtered frames, still = MAD_gf < 0.8 and flow < 0.3. "Audit" is the figure printed in the audit; "Original" is my rerun on the same master. They agree in ranking but not exactly (the audit does not give its Farneback settings), so compare the Original and V2 columns.

| frames | scene | audit flow | original flow | V2 flow | original MAD_gf | V2 MAD_gf | original still % | V2 still % | V2 vs 0.45–0.8 |
|---|---|---|---|---|---|---|---|---|---|
| 0–157 | eye drawing | 0.072 | 0.123 | **0.224** | 0.456 | **0.651** | 79.0 | **44.6** | below |
| 158–161 | razor wipe 1 | 5.346 | 6.069 | **38.342** | 18.059 | **36.251** | 0.0 | **0.0** | n/a (wipe) |
| 162–209 | laptop red | 0.280 | 0.332 | **1.380** | 1.042 | **1.624** | 27.7 | **51.1** | above |
| 210–269 | laptop grey | 0.275 | 0.566 | **1.481** | 0.984 | **1.108** | 54.2 | **81.4** | above |
| 270–329 | essays | 1.023 | 0.942 | **0.820** | 3.096 | **1.791** | 25.4 | **55.9** | above |
| 330–359 | written word | 0.637 | 0.629 | **0.658** | 1.465 | **1.368** | 6.9 | **51.7** | in range |
| 360–509 | painting | 0.275 | 0.319 | **0.312** | 1.010 | **0.879** | 52.3 | **66.4** | below |
| 510–539 | Pulo poster | 0.903 | 0.883 | **0.987** | 2.132 | **1.894** | 48.3 | **51.7** | above |
| 540–674 | Pulo UI | 2.637 | 2.704 | **1.895** | 3.576 | **3.154** | 73.9 | **69.4** | above |
| 675–719 | BatchCraft title | 0.218 | 0.246 | **0.205** | 0.917 | **0.608** | 72.7 | **79.5** | below |
| 720–869 | BatchCraft UI | 1.019 | 0.857 | **0.942** | 1.202 | **1.147** | 83.2 | **83.2** | above |
| 870–959 | Saligan / Charter | 0.601 | 0.636 | **1.996** | 2.043 | **2.487** | 66.3 | **62.9** | above |
| 960–1109 | KP Quest | 0.101 | 0.146 | **0.654** | 0.498 | **1.156** | 83.9 | **67.1** | in range |
| 1110–1259 | covers | 0.639 | 0.764 | **0.735** | 1.653 | **1.034** | 58.4 | **58.4** | in range |
| 1260–1529 | kinetic type | 0.108 | 0.127 | **0.175** | 0.582 | **0.267** | 82.5 | **84.4** | below |
| 1530–1589 | ganache | 0.940 | 1.039 | **3.234** | 1.682 | **1.908** | 5.1 | **37.3** | above |
| 1590–1769 | Mer-Nel's | 0.394 | 0.438 | **0.416** | 0.814 | **0.524** | 49.7 | **65.4** | below |
| 1770–1919 | end card | 0.153 | 0.169 | **0.050** | 0.556 | **0.059** | 83.2 | **96.0** | below |

Reading this honestly:

- Scenes in range: original 4, V2 3. **V2 does not improve on this metric overall.** It removes drift (which counts as flow) and concentrates movement in short settles, pushes and feeds.
- The end card (0.050) and BatchCraft title (0.205) are quieter than the original. On a page that is about 99% empty paper, a whole-frame average cannot reach 0.45 without moving everything constantly.
- Captured movement holds on 4-frame steps: MAD_gf on step / between steps is 1.05 / 0.38 (drawing), 1.50 / 0.23 (painting), 12.94 / 0.02 (Pulo), 7.48 / 0.03 (BatchCraft).

## 8. Typography baselines and contrast (measured)

The last inked row of each line, found in the video. Contrast is WCAG 2.1, ink against the median paper colour and against the worst 1% of paper pixels nearby. The original's red caption words measured 2.74:1 in the audit.

| line | frame | set baseline | found | mod 28 | contrast | worst 1% |
|---|---|---|---|---|---|---|
| caption 9-151 | 80 | 1456 | 1456 | 0 | 9.96:1 | 8.13:1 |
| caption 169-249 | 209 | 1456 | 1456 | 0 | 17.38:1 | 17.33:1 |
| caption 259-361 | 310 | 1456 | 1456 | 0 | 17.37:1 | 17.26:1 |
| caption 371-487 | 429 | 1456 | 1456 | 0 | 17.35:1 | 17.17:1 |
| caption 497-580 | 538 | 1456 | 1456 | 0 | 17.37:1 | 17.21:1 |
| caption 590-668 | 629 | 1456 | 1456 | 0 | 17.35:1 | 16.92:1 |
| caption 678-772 | 725 | 1456 | 1456 | 0 | 17.36:1 | 16.89:1 |
| caption 782-863 | 822 | 1456 | 1456 | 0 | 17.35:1 | 16.90:1 |
| caption 879-994 | 936 | 1456 | 1456 | 0 | 17.38:1 | 17.06:1 |
| caption 1004-1103 | 1053 | 1456 | 1456 | 0 | 17.35:1 | 17.33:1 |
| caption 1121-1253 | 1187 | 1456 | 1456 | 0 | 17.38:1 | 16.97:1 |
| caption 1541-1627 | 1584 | 1456 | 1456 | 0 | 17.35:1 | 17.06:1 |
| caption 1636-1763 | 1699 | 1456 | 1456 | 0 | 17.38:1 | 17.02:1 |
| One creative | 1318 | 924 | 924 | 0 | 17.39:1 | 17.29:1 |
| perspective. | 1346 | 924 | 925 | 1 | 17.39:1 | 17.29:1 |
| One creative (fed) | 1346 | 812 | 812 | 0 | 17.28:1 | 17.23:1 |
| What should | 1411 | 924 | 924 | 0 | 17.28:1 | 17.17:1 |
| your next project | 1451 | 924 | 924 | 0 | 17.28:1 | 17.17:1 |
| make possible? | 1490 | 924 | 924 | 0 | 17.28:1 | 17.23:1 |
| your next project (fed) | 1490 | 812 | 812 | 0 | 17.28:1 | 17.15:1 |
| What should (fed) | 1490 | 700 | 700 | 0 | 17.31:1 | 17.21:1 |
| G. STUDIO | 1870 | 700 | 700 | 0 | 17.36:1 | 17.20:1 |
| COMMENT PREVIEW | 1870 | 840 | 840 | 0 | 17.37:1 | 17.12:1 |
| for a free… | 1870 | 896 | 896 | 0 | 17.35:1 | 16.64:1 |
| OR TAP THE LINK | 1870 | 980 | 980 | 0 | 17.35:1 | 17.06:1 |

All 25 lines land on the grid; one reads 1 px low, within detection tolerance. The lowest contrast is the first caption, which sits on the photographed sketchbook. Essay titles use an 84 px (3 × 28) line step in the layout but were not separately measured.

## 9. Transition and stability inspection

**Measured**

- Wipe 1, leading edge x, f158–163: 1056 → 939 → 542 → 145 → 28 → 0. Same x at y = 1560 and y = 1850, so vertical.
- Wipe 2, leading edge x, f923–928: 993 → 890 → 540 → 190 → 87 → 70. Same x at top and bottom.
- Bezel lock f209→210: dx 0.01, dy 0.94 px (limit 2 px).
- Painting canvas, f378–509: largest displacement 0.03 / 0.04 px. Blank-canvas luminance slope -0.0008 per frame (audit: −0.055).
- Brush area: 0.43 px/frame on average; 9 of 32 steps reach the audit's 0.5 px/frame. **Target not met** (§12).
- KP Quest wall, f985→1100: -0.68 / 0.34 px (audit: −28 / −10 px ramp).
- Mer-Nel's, f1660→1765: sign -3.5 / 1.6 px, shopfront 4.0 / -0.9 px (audit: +20 / +14 px ramp). Residual movement remains because the source camera arcs around the building.

**Visual judgment:** 96 frames around the wipes, screen pushes, table reflow, platen feed and store reveal were checked in the delivered file. No crossfades, blank frames between scenes, clipped captions or doubled edges were seen. The film was reviewed as frames and contact sheets, not as real-time playback.

## 10. Structural occupancy (from the layout)

The main plate is 952 × 1232 px, **56.6%** of the frame, leaving 43.4% margin. That meets the audit's 55–65% / 35–45% for full-plate scenes. The drawing (f0–157) is full-bleed. On type pages the same area is a ruled field, not solid content.

## 11. Foreground pixel occupancy (measured)

Pixels more than 28 levels from the border median.

| frames | scene | original % | V2 % | V2 negative % |
|---|---|---|---|---|
| 0–157 | eye drawing | 57.7 | 82.8 | 17.2 |
| 158–161 | razor wipe 1 | 44.5 | 67.4 | 32.6 |
| 162–209 | laptop red | 37.8 | 33.7 | 66.3 |
| 210–269 | laptop grey | 41.6 | 56.1 | 43.9 |
| 270–329 | essays | 8.1 | 18.5 | 81.5 |
| 330–359 | written word | 21.4 | 19.9 | 80.1 |
| 360–509 | painting | 56.5 | 47.9 | 52.1 |
| 510–539 | Pulo poster | 52.3 | 19.6 | 80.4 |
| 540–674 | Pulo UI | 31.2 | 25.7 | 74.3 |
| 675–719 | BatchCraft title | 4.5 | 4.5 | 95.5 |
| 720–869 | BatchCraft UI | 22.0 | 51.9 | 48.1 |
| 870–959 | Saligan / Charter | 45.9 | 52.9 | 47.1 |
| 960–1109 | KP Quest | 24.1 | 35.4 | 64.6 |
| 1110–1259 | covers | 22.3 | 33.5 | 66.5 |
| 1260–1529 | kinetic type | 1.6 | 1.0 | 99.0 |
| 1530–1589 | ganache | 22.9 | 55.9 | 44.1 |
| 1590–1769 | Mer-Nel's | 34.3 | 37.1 | 62.9 |
| 1770–1919 | end card | 2.3 | 1.3 | 98.7 |

This metric counts dark picture areas on carbon pages as empty, so it reads low on scenes such as the Pulo and BatchCraft covers. The type pages remain about 99% negative by pixels: **the 35–45% target is met there only structurally.**

## 12. Remaining limitations

1. **Mean flow target** missed in most scenes (§7).
2. **Brush flow ≥ 0.5 on every frame** cannot hold together with the audit's own 15 fps posterising, which freezes 3 of every 4 frames. Measured per step it also falls short: the painter holds the brush nearly still for part of the clip.
3. **Captions are 40 px, not 18–22 px.** A deliberate departure: 20 px on a 1080 px frame is hard to read on a phone.
4. **Caption line height is 56 px** (2 × 28) for the same reason.
5. **Soft source material:** Mer-Nel's (f1590–1769), Written Word (f330–359) and the essay images (f270–329) are visibly softer than the rest.
6. **Second-generation pixels:** f540–674 and f720–869.
7. **Specular highlights:** a temporal lock was applied to the painting, but the audit's exact highlight region is not specified, so its Δ = 0 target was not reproduced.
8. In the BatchCraft capture the "P" of PLATE COST is clipped. That is in the original capture.
9. The master is H.264 at CRF 13 (about 17.6 Mbps).

## 13. Final ffprobe output

```
index=0
codec_name=h264
profile=High
codec_type=video
width=1080
height=1920
pix_fmt=yuv420p
color_range=tv
color_space=bt709
color_transfer=bt709
color_primaries=bt709
r_frame_rate=60/1
avg_frame_rate=60/1
duration=32.000000
bit_rate=17605227
nb_frames=1920
nb_read_frames=1920
nb_read_packets=N/A
nb_streams=1
nb_programs=0
format_name=mov,mp4,m4a,3gp,3g2,mj2
duration=32.000000
size=70445078
bit_rate=17611269
audio streams: 0
```

SHA-256: `2899138f587a51d4b7bac3c2bbc39255d51550d3e8dc1e1ecce5b4af45dbc7cf`

## 14. Rendered files

In `gstudio-backwards-v2/out/` (not committed, because the repository is public):

- `GSTUDIO_BACKWARDS_32S_V2_MASTER_60FPS.mp4`: master
- `GSTUDIO_BACKWARDS_32S_V2_PREVIEW_720.mp4`: 720 × 1280 preview
- `GSTUDIO_BACKWARDS_32S_V2_CONTACT_SHEET.jpg`: every 24th frame
