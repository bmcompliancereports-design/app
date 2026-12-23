# V23 Quiet Precision: visual and technical report

**File:** `out/GSTUDIO_BACKWARDS_MASTER_V23_QUIET_PRECISION.mp4`. The V22 master and the 82-second V23 were not touched.

**The idea:** the painter's step back is the one authored gesture. He turns from the canvas, and the painted figure glowing on a dark ground is replaced, in the same place on screen, by an island glowing on a dark sea. The film returns to that painting for its last question.

## Measured
| | |
|--|--|
| Picture | 1080x1920, 60 fps constant, 4,020 frames, 67.000 s, H.264, yuv420p, Rec.709, fast start |
| Decode errors, uneven frame times | none, none |
| Sound | V22 stream copied; MD5 `bebec2da...` matches the V22 master; starts at 0, 67.000 s; -16.43 LUFS, -1.10 dBTP |
| Edit list | 19 shots, no gap or overlap; every source frame inside its measured window; no source plays faster than real speed |
| Late or blank frames | none added. 3857-3870 is the short black before the closing, already in V22 |
| Kept parts against V22 | opening and finale differ by at most 0.41 of 255 above the subtitle area (compression) |
| Subtitles | 37 lines, one at a time, genuine Georgia Regular and Italic 2.05, 40 px, baseline 1370, widest 737.6 of 885.6 px |

## Kept, removed, rebuilt
- **Kept:** 0-14 s picture and cuts; cake, storefront and closing at their V22 frames; all sound.
- **Changed inside the kept opening:** the lower third is graded darker so the subtitle can be read.
- **Removed:** flying clippings, the paper grid, the red title and red portrait, oversized narration type, literal newsletter, infographic and flowchart, white and red rooms, circular crops, the queue of dots, the G mosaic, the dot and line before the cake.
- **Rebuilt:** 14-59 s.

## The two step-back studies
| | A: digital reframe | B: editorial cut (chosen) |
|--|--|--|
| Last painting frame | film 976, source 198 (6.60 s) | the same |
| First page frame | film 977, source 4, 2.46x on the island | film 977, source 4, page at 0.72x |
| Dominant shape | island fills the frame | island stands exactly where the painted figure stood (853, 747) |
| Direction, speed | draws back fast, then slows | none; the body's turn is the movement |
| Length, point of rest | 54 frames, rests at 1031 | hard cut, at rest at once; the title then writes itself where the man stood |
| On a phone | enlarged and soft at first; the page is clear only after about half a second | clear from the first frame |
| Feeling | an effect that shows itself | recognition: the same composition in another medium |

## First render: what was weak and what changed
**Compositions:** (1) BatchCraft came to rest on mostly empty navy; it now rests on the name and half the plate. (2) The LaundryLane photo strip was thin and cropped; it now fills the same window as the shots around it. (3) KP Quest ended on a half-visible caption; the shot ends before it.

**Transitions:** (1) The painting faded through empty frames; the dark screen now comes up underneath. (2) Some subtitle lines changed two or three frames before a cut; lines that begin within seven frames of a cut now begin on it.

**Later fixes:** a painter cut five frames early against V22; vermilion removed from four lines where it was lost on wood, skin or chocolate.

## The ten questions
1. One coherent film: yes, the painting opens, turns and closes the argument. 2. Turning point personally authored: yes, it is his own movement and canvas. 3. Designs recognisable: yes; Pulo Sereno, LaundryLane, BatchCraft and Villa Solara show their names. KP Quest is shown by its hall and room, without a title. 4. Distinct personalities: yes. 5. Breathing room: yes; Pulo Sereno holds 3.7 s, LaundryLane 8 s, the closing painting 4.7 s. 6. Transitions motivated: mostly. The strongest are painting to island and watercolour to plate; the graphite to LaundryLane cut is plain. 7. Works muted: judged from frames, yes. 8. Narration connected: yes, by relation and not by illustration. 9. Subtitles restrained: yes. 10. Mer-Nel's earned: yes, nothing hints at it before 58.9 s.

## Limits
- Judged from still frames and frame-by-frame strips. Nobody has watched it play with sound here.
- Whisper was not available: its download host is blocked in this workspace. Word times come from local forced alignment (pocketsphinx, with a hand-made Tagalog pronunciation list) of the narration recordings that are in the V22 mix, checked against the pauses in them. The words follow the known script; they were not transcribed afresh. Tagalog word times are the least certain.
- Villa Solara exists here only as a still page image; its movement is reframing.
- The painter, watercolour, graphite and KP Quest building pictures are shown as supplied. The first two painter clips carry a small star mark at the lower right, as in V22.
- The painting close-up is enlarged 1.9x and is slightly soft.
- The laptop before the cake is one held frame with a slow push.

Georgia is not in the repository. Put `Georgia.ttf` and `Georgia-Italic.ttf` in `public/assets/fonts/`; the film will not render without them.
