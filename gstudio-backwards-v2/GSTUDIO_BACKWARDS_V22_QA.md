# G. Studio "Backwards" V2.2: motion and transition QA

Idea: one sheet, worked on without lifting the hand. Each incoming picture takes over an edge, a rectangle or a line that the outgoing one is already moving.

## Changed on request
- The yellow "1ST PLACE" lettering is off the violet poster. `tools/art.py` refills only the letters and a thin margin around them from the poster's own purple. 4.1% of the poster's pixels changed, all in the top right corner. The film still sets FIRST PLACE and the club name below.

## Transitions
| Boundary | Frames | What carries it |
|---|---|---|
| Drawing to laptop | 111-128 | The page parts along the sketchbook's top edge, which levels out into the laptop lid |
| Laptop to painting | 225-250 | The screen rectangle becomes the canvas and opens from the same anchor |
| Painting to newspaper | 405-430 | The painting closes onto the press photo's rectangle; the paper edge comes down in 12 frames |
| Newspaper to announcement | 516-540, cut at 528 | One shared path for the wheel's centre and size, with no slow-down at the cut |
| Award to Pulo Sereno | 616-633 | The artwork's frame stays and becomes the website's hero |
| Pulo Sereno to BatchCraft | 757-782 | The gutter between the two pictures climbs; the page changes with it |
| BatchCraft to Saligan | 893-912 | Three columns of the layout grid, 3 frames apart |
| Saligan, Charter, barangay | 945-951, 982-998 | Same direction, right to left |
| Barangay to covers | 1099-1117 | Three bands on the covers' own rows |
| Covers to type | 1214-1240 | Pictures leave through their cells; hairlines stay; the dark page opens from the last cell |
| Type to ganache | 1522-1540 | The picture opens from the last line's baseline |
| Ganache to storefront | 1583-1600 | One rising edge |
| Storefront to end card | 1756-1775 | The page closes on the top edge of the red fascia, which becomes the end card's rule |

The easings are the three in the brief. The sheet's old register drift, the shared zoom-in entrance and the breathing on type are removed.

## Measured on the encoded master
- 1080 x 1920, 60/1, 1920 decoded frames, 32.000 s, yuv420p, one stream, no audio.
- Match cut: the wheel moves 35 px, 45 px, 45 px on the frames before, at and after the cut. It is 0.45 px off the shared path at the cut and at most 0.03 px either side. Fitted rotation at the cut is -0.36 degrees, from two different printings; no rotation is applied.
- No frame inside any of the 14 measured transition windows is a stall.
- Headline, recognition, and end card holds: optical flow 0.000.
- All 13 captions and the checked type lines land on their baselines. Visual centres are within 5 px of the middle, except "perspective." (7.5 px, italic with a full stop). "make possible?" was measured separately at 2 px, because the checker reads only its white word.
- Lowest contrast: vermilion on the sketchbook, 3.18:1 at 44 px semi-bold.

## Looked at
Five frames around each boundary, selected full-size frames, and 40 frames at 270 x 480.

## Limits
- Reviewed as frames and measurements, not watched in real time.
- No motion blur was added.
- The ganache footage has a hard cut-out edge on one swirl. It is in the footage and was in earlier versions. It shows slightly larger here because the picture is scaled 1.24 to leave room for its move.
- The storefront footage still drifts about 4 to 5 px over its hold, as before.
- The ganache now sits on the dark page (it was ivory), so type, ganache and storefront stay on one page.
