# G. Studio "Backwards" V2.6: the client's own cut, four new backgrounds, clean voice

`GSTUDIO_BACKWARDS_34S_V26_WITH_AUDIO.mp4`: 1080 x 1920, 60/1, 2076 frames, 34.600 s, AAC stereo.

- Cut: read frame by frame from the client's 30 fps edit (`src/Cut.tsx`) and rendered again from source at 60 fps. Outside the four scenes the picture is the same; in fast moves it can sit 1/60 s apart, because the edit was exported at 30 fps.
- Backgrounds (`src/Place.tsx`): island behind Pulo Sereno, newspapers behind Saligan and the Charter, desk behind KP Quest, G. Studio workspace behind the covers. The work is at 86% on a matted sheet so that the photograph shows; the caption line and size do not change.
- Voice: the dry recording. No filter, reverb, compressor or limiter. Position matches the client's edit to the millisecond at nine points.
- Echo: the earlier music track still held a faint shadow of the voice. `tools/music.py` takes it out by comparing repeats of the tune. Correlation of music level with voice level 0.50 before, 0.12 after.
- The supplied edit had 16313 clipped samples; this file has none. Peak -1.0 dBFS before AAC, -16.0 LUFS, so it plays softer than the edit.

Not done here: listening, or watching in real time. The `Backwards32` composition is not a deliverable any more: its award to Pulo change was not redrawn for the new backgrounds.
