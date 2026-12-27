# Phase 04 correction pass

Reviewed commit: `94489de`. Work started from `c26e663`, which already held the entrance fix and part of the overlap fix. Branch `seven-ways`. Preview only. Phase 05 not started.

**How to read "verified":** checked in headless Chromium, on a computer. No physical phone, Safari or screen reader was used by the tester.
The same checks were run on the reviewed commit first. 131 of 331 failed there, some only because that version has no state names to read. On this version all 480 pass, plus 46 in the navigation walk.

| # | Item | Status | What was found, and what changed |
|---|---|---|---|
| 01 | Partial gestures hide controls | FIXED AND VERIFIED | Reproduced. Six states are now separate: idle, gesture, partial, completing, opened, closing. Instructions and button stay after one tap, two taps, an incomplete wipe and an interrupted wipe. The button finishes from there. Closing by keyboard used to lose the focus, and that is fixed too |
| 02 | Rapid Back | FIXED AND VERIFIED | Reproduced at 0, 50, 100 and 190 ms. Every opening is a numbered operation that Back, Forward, Escape, the index or another invitation cancels. 28 timed combinations agree on dialog, address, inside state and history |
| 03 | Old opening reachable by keyboard | FIXED AND VERIFIED | Reproduced. The finished opening is inert and hidden from the accessibility tree, and stays visible. Focus moves to the collection. **Also found: "Play the opening again" never replayed it. Now it does** |
| EX | Opened covers overlap | FIXED AND VERIFIED | Labels are measured as drawn, then given room. If an opened preview is in the way, it gives up its lower edge. Closed covers keep their places. Six combinations at nine screen sizes, 15 points on every control |
| 04 | Preview or live | FIXED AND VERIFIED | Open invitation, View details, Close preview, on all seven. The first is the solid button. Each label carries the number, the name and the word Preview. Screenshots untouched |
| 05 | Rates and Inquire | FIXED AND VERIFIED | Both are in the existing index, always in view. Back and Forward work. Prices and form address unchanged |
| 06 | Words and artwork | FIXED AND VERIFIED | Habí, laptop: nearest letter to cord 0 px before, 20 px now. Share of letter edges under 3:1 contrast: Pull 9.0% to 0.0%, Push 12.9% to 3.4%, "the mist." 5.7% to 0.2%, "the dial." 4.4% to 0.0%. Measured on the drawn artwork |
| 07 | Commercial claims | FIXED AND VERIFIED (wording). Reply delivery itself remains UNVERIFIED | Blanket sentence replaced as asked. Claims about a downloadable list, a passcode and an enforced seat limit were removed. The evidence matrix is private and is not in this public repository |
| 08 | Match cut cancellation | FIXED AND VERIFIED | Reproduced. A cut can be stopped from before its first wait. Stopping cleans up and goes nowhere. Finishing cleans up and arrives |
| 09 | Focus | FIXED AND VERIFIED | The control that was pressed is remembered. If it cannot be seen, the nearest one that can is used. A visitor who has moved on keeps the focus. All seven, closed and open, two sizes |
| 10 | More invitations | FIXED AND VERIFIED, with a limit | 8 and more broke the page before. 8, 12, 13 and 20 now work, including entries with unknown movements and missing details. Test entries exist only inside the test. **Limit:** the paper opening is locked and holds seven covers, so an eighth appears in the collection and not in the opening |
| 11 | Graphics memory | FIXED AND VERIFIED | Numbers below. No leak was confirmed before, and none is claimed. As a precaution, an empty frame can no longer cover the photograph |
| 12 | Test correctness | FIXED AND VERIFIED | Every check compares with an exact value. A failure ends with exit code 1. Stand-in pages and real websites are reported separately |

## Found on the live preview, not in the review

**Covers could open by themselves.** FIXED AND VERIFIED. On the first corrected preview, Casa de Piedra opened with nobody touching it, while the count still said 0/7. The movement clock compared two different clocks, so on a slow browser time ran backwards and the cover was thrown open. The fault dates from Phase 02 and could have happened on a slow phone. It was repeated in a test first: 11 covers opened by themselves. Now none do, with frame times up to 120 ms late.

## Graphics, measured

Phone size 393 x 695 at three pixels per point, two trips through the gallery, software rendering.

| | Before | Now |
|---|---|---|
| Drawn canvases kept at once | up to 15 | up to 8 |
| Their memory, computed as width x height x 4 | 9.6 to 18 MB | 2.7 to 13.7 MB, 6.3 MB at most after the third sheet |
| Pictures in graphics memory | 8 at most | 8 at most |
| Clocks running, movements at once | 1, 2 | 1, 2 |
| Speed samples kept | no limit | 60 at most |
| Graphics context lost | Hamog's cover not checked | All seven show their photograph and still open |

Graphics memory for the eight pictures is an estimate, about 10.8 MB each and up to 20.8 MB for Hamog. Real use on an iPhone is UNTESTED.

## Files
- `docs/corrections/before-after-phone-390.jpg`, `before-after-laptop-1440.jpg`
- `docs/corrections/results-after.txt`, `results-reviewed-commit-94489de.txt`
- `docs/corrections/word-contrast-before.txt` (measured at `c26e663`), `word-contrast-after.txt`
- `tools/test_corrections.py`, `tools/test_navigation.py`, `tools/measure_words.py`
