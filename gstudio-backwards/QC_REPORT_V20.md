# QC report, V20 final

`out/GSTUDIO_BACKWARDS_MASTER_V20_9x16_60FPS.mp4`. Raw results are in `qc/v20/` and `qc/v20-camera.json`.

| Check | Result |
|---|---|
| Format | 1080x1920, 60 fps constant, 4,920 frames, 82.000 s, H.264, Rec.709, AAC 48 kHz |
| Full decode | No errors |
| Camera | All docks and scene boundaries pass; no planes cross; the camera passes through nothing |
| Wordmark clearance | BuildQuote stays 38 px or more from the frame edge |
| Beat | All 129 kicks sit on the 128 BPM grid. In the audio, 128 attacks were found within about 1 ms; 1 is masked by another sound |
| Ducking | 11.0 dB median under the voice |
| Silence 4268-4295 | Music and effects are digital zero. Narration is not muted |
| Loudness | -16.35 LUFS, -1.11 dBTP |
| Repeat render | Sampled stills are identical |
| Screen time | BuildQuote 174 frames, Villa Solara 101 |

Motion tests were rendered and reviewed before the final: A, B, C-D, the public-work sections and E. After corrections, B, C-D and E were covered by the final render, not by separate new tests. The final was reviewed as one frame per second plus the frames around the main cuts. It was not listened to by ear: audio was checked by measurement only.

## Differences from the directive

- **Clip 03** is a camera move over Clip 04 footage, not AI-generated video.
- **Clip 08** was not received.
- **Music** was not supplied. The score is original and synthesised.
- **Loudness** stops at the narration's peaks. Going louder needs limiting, which would reshape the voice.
- **Public-work cylinder** has radius 5, not 3.6, so neighbouring works stay visible. Corridor walls are turned 44 degrees, not 62, so titles can be read.
- **Cake cuts** are 12 frames apart, faster than the beat. Each has its own hit.
- **Cake** is one source shot in four framings.
- **Hard cuts in Acts I-II** moved up to 3 frames to land on eighth notes.

## Known limits

- Painter clips are 24 fps and keep that cadence. No interpolation. Both carry a small sparkle at the lower right.
- Clip 10 is 672x448 and looks soft. The KP Quest and Pulo Sereno recordings are 910x512.
- During the Pulo Sereno recording, the cover below it is cropped at the left edge.
- References set framing and arrangement. No fidelity to reference motion is claimed.
