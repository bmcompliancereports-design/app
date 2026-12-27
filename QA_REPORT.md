# QA report, Phases 02 and 03

Headless Chromium only. No physical device.

| Check | Result |
|---|---|
| All seven opened by simulated touch at 390 x 844 | Pass |
| Short pull or press springs back (Habí, Amalfi, Hardin) | Pass |
| Seal opens on the third tap, not before | Pass |
| Vertical swipe scrolls past a closed sheet without opening it (Hardin) | Pass |
| No sideways overflow at nine sizes, 320 to 1920 | Pass |
| Words clear of labels | Pass at 6 of 9 sizes. Slight touches at 320 x 568, 844 x 390 and 1920 x 1080 |
| No text under 14px, no text outside the screen, second half | Pass at nine sizes |
| Reduced motion, opened by keyboard, focus lands on the link | Pass (Habí) |
| Script errors | None |
| Rendered and looked at, 390, 430 and 1440 | Done, two passes. See `docs/prototype` |
| LCP, INP, CLS, frame rate, screen reader, measured contrast | UNTESTED |

## Phase 03

| Check | Result |
|---|---|
| All seven movements drawn at rest and mid-movement, phone and desktop | Pass, looked at |
| Picture at rest matches the photograph | Escolta, Intramuros exact. Hamog, Amalfi, Piedra within 0.11 of 255. Habí and Hardin not cleanly measured: the opening hint was moving in the comparison |
| Sudden jumps in the recording | None. The only large changes are the four sheet changes |
| Most movements at once | 2 |
| Stops after leaving the sheet | Pass |
| Touch gestures on all seven | Pass |
| Reduced motion, and no WebGL | Covers still open, no script errors |
| Frame time with software rendering | 17 to 67 ms. Not a measure of a real phone |
