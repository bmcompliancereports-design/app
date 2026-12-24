# G. Studio "Backwards" V21: QA

Idea: **the brush tip becomes the centre of the wheel.** Physical art runs off the page; print and digital work share one plate.

## File
| Check | Result |
|---|---|
| Size, rate, format | 1080×1920, 60/1, yuv420p |
| Decoded frames, duration | 1920, 32.000 s |
| Audio streams | 0 (silent master) |
| F1530–F1919 against V3 | all 390 decoded frames identical (MD5, full resolution) |
| SHA-256 | `0e7b02fcf965d13ffa18dd55c5290ee3b78862df41c06442c417e7a50c5b225a` |

## Timeline
| Frames | Scene |
|---|---|
| 0–119 | Eye drawing. 18-frame entrance, 40 px and 1.08→1.02. Razor on F114–119 |
| 120–239 | Laptop: THE MAN, PERSPECTIVE, VISION |
| 240–419 | Painting, full width. F408–419 closes to the newspaper photograph's rectangle |
| 420–515 | A. Paper edge (12 frames), then headline hold |
| 516–539 | B. Move, hard cut on F528, settle |
| 540–629 | C. Recognition. Website clip on F624–629 |
| 630–764 | Pulo Sereno |
| 765–899 | BatchCraft |
| 900–989 | Ang Saligan, Citizen's Charter |
| 990–1109 | Barangay interior |
| 1110–1229 | Project covers |
| 1230–1529 | Kinetic type |
| 1530–1919 | Unchanged |

## Arts sequence
| Check | Result |
|---|---|
| Wheel centre across F527→F528 | about 1.5 px (1.5 px in both the motion test and the master) |
| Wheel diameter across the cut | within 1.2 % (ratio 1.004 and 0.988 in the two files) |
| Typical feature offset | 2.3–2.4 px. The two supplied pictures differ slightly, so zero is not possible with scale and translation only |
| Headline hold, F432–515 | flow 0.001 px/frame |
| Recognition hold, F552–623 | flow 0.004 px/frame (the film's thin guide lines still drift 4 px) |
| Text baselines | 1344, 1400, 1484: all on the 28 px grid |
| Contrast | carbon 17:1, burgundy title 12:1 |
| 270×480 view | headline, wheel, FIRST PLACE, club and title legible in still frames |

No opacity changes, rotation, blade movement or generated imagery. The first motion test was discarded: it had rendered the wrong frames. The figures here come from the corrected render.

## Rest of the film
Laptop keyboard drift 0.8 px at F190 and 1.5 px at F238 (limit 2). Painting canvas drift 0.05 px. Every script line is on its expected baseline. Vermilion words are 3.2–4.6:1, which passes for large type only.

## Decisions to know about
- **Headline** uses the newspaper's own letters, re-broken into the three requested lines. It is a condensed face fitted to 848 px, so its nominal size is about 120 px, above the suggested 72–84.
- **Newspaper tone** is lifted to the film's ivory, and the photograph's brightness with it. Blank paper above and below the article is synthesised from the sheet's own grain.
- **Removed:** the written-word laptop, the essay covers (no slot in the new timeline) and the REFLECTION screen.
- **Pulo Sereno and BatchCraft** pair the existing title art with frames from the sites' own 1080p captures. They are crops, not full screens.
- **Paper colours** after F765 were reassigned so ivory and carbon still alternate.
- **Painting** has seven more steps of the same clip and one more faint simulated stroke.
- "Four-project montage": the approved film has five covers, and all five are kept.
- The artwork plate starts at x = 64, like every plate. Essential type stays inside 72.

## Not checked
Real-time playback on a phone. Checks were made on frames and measurements.
