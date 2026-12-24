# G. Studio "Backwards" V2.7: follow the dot

`GSTUDIO_BACKWARDS_34S_V27_WITH_AUDIO.mp4`: 1080 x 1920, 60/1, 2076 frames, 34.600 s, AAC stereo. Same length and voice position as V2.6.

- Painting: the client cut showed 0.7 s twice, and the supplied clip itself dips the brush three times. Now its first 99 pictures play once, at about 82% speed: one dip, then painting until the page closes.
- Sound: two seconds at the start, and two at about 27 s, held a shadow of the voice and almost no music; there the voice stands alone. Elsewhere the shadow is replaced from returns of the same bar (`tools/music.py`). Correlation of music level with voice level: 0.50 in V2.5, 0.12 in V2.6, -0.11 now. Voice: the dry recording, no processing. No clipped samples.
- Transitions: six cuts and wipes became one camera move through round things (`src/camera.ts`, `src/Cut.tsx`): bowl to horizon, lantern to plate, plate to magnifier, seal to brass stamp, badge to the red dot of G. Studio, and that dot into the closing lines.
- Motion blur on 376 frames: 8 rendered moments each, and in the dives 7 more steps along the camera's path between them (`tools/blur.py`).

Looked at: stills through every dive, the whole painting shot, and the opening of the other changes. Not done here: listening, or watching in real time.
