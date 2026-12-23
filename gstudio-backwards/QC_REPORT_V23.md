# QC report, V23 "Quiet Precision"

`out/GSTUDIO_BACKWARDS_MASTER_V23_9x16_60FPS.mp4`. A targeted revision of the 82-second V21. Raw results: `qc/v23/`, `qc/v20-camera.json`, `EDL_V23.json`.

| Check | Result |
|---|---|
| Format | 1080x1920, 60 fps constant, 4,920 frames, 82.000 s, H.264, Rec.709, AAC 48 kHz |
| Full decode | No errors |
| Sound | Same MD5 as the V21 audio stream; starts at 0 and lasts 82.000 s. -16.39 LUFS, -1.11 dBTP |
| Source windows | Every recorded frame is inside the allowed windows, none excluded; no source frame is used by two shots, apart from the deliberate reverse at 4195 |
| Speed | 0.7x to 2.4x; largest change between two frames is 0.26x (`trajectory.csv`) |
| Subtitles | 45 phrases, one line each, 44 px, x 540, baseline 1370; widest 694 px of 885 allowed; shortest up for 51 frames |
| Boundaries | -2 to +2 strips viewed at all 28 cuts; no black or white flash |
| Late frames | Compared with a separate full render: the two flagged frames (1186, 1501) are inside sections changed between the renders |

The scan also lists 18, 46 and 74 (cuts inside the approved opening), 1440 (viewport resizing) and 3403 (the dialogue changes inside the KP Quest recording). It reports 4754-4770 as black, before the logo, and 4288-4405 as still, where only a hairline moves.

## How it was looked at

There is no video playback here. Revised sections were viewed as 12 fps contact sheets from the final file, unrevised ones at about 3 fps. Not listened to by ear. **`GSTUDIO_subtitle_placement_reference.jpg` was not supplied, so the subtitle position follows the written numbers and was not compared with that picture.**

## Styleframes: what was chosen

| Sequence | Chosen | Rejected |
|---|---|---|
| Montage opening | The canvas, pulled back to show the painter | Close-up drawing: strong, but nothing in it steps back |
| Pulo Sereno | Tall crop, 940x1080 | Whole page at 608 px high: headline too small |
| BatchCraft | Tall crop following the numbers | Whole plate: values unreadable on a phone |
| LaundryLane | Full-width band, then the full price list | The crop in the brief: it cuts off the service names |
| KP Quest | Tall door and plaza, then the whole dialogue card | Fixed crop: it cuts the dialogue |

## Self-critique

Ten questions from the brief, asked of each revised sequence from the renders. Where the answer was a weakness:

- Fixed: one black frame at 637; white edges showing before the cut opened at 1186; doubled letters in the KP Quest push-in; subtitles raised from 42 to 44 px after the 270x480 check.
- Remaining, question 6: the ring of covers (2840-3322) is still a gallery of cards. It is approved V21 material, so its form was kept and only the works in it changed.
- Remaining, question 9: the LaundryLane band (637-890) barely moves for four seconds, because the recording itself is calm and the line is long.
- Remaining, question 8: the BatchCraft portion slider appears three times, with different frames, the last one in reverse.

Key values were read at 270x480: PHP 188.00, 54.58%, PHP 45,000, 155g, $81.00 and Lupon Secretary Maria. The Maria title is the smallest of them.

## Departures from the brief

- Recordings run faster or slower than real time where the narration slot is not the length of the window.
- Several crops are wider than specified, for the reasons above.
- The later LaundryLane slot in V21 now holds BatchCraft: all allowed LaundryLane material was already used.
- The storefront clip is 672x448 and looks soft. The painter clip is 24 fps.
