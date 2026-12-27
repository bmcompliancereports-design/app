# QA report, Phase 02 prototype

Headless Chromium only. No physical device.

| Check | Result |
|---|---|
| All seven opened by simulated touch at 390 x 844 | Pass |
| Short pull or press springs back (Habí, Amalfi, Hardin) | Pass |
| Seal opens on the third tap, not before | Pass |
| Vertical swipe scrolls past a closed sheet without opening it (Hardin) | Pass |
| No sideways overflow at nine sizes, 320 to 1920 | Pass |
| Large word clear of the text below it | Pass at 7 of 9 sizes. Fails slightly at 320 x 568 and 844 x 390 |
| Reduced motion, opened by keyboard, focus lands on the link | Pass (Habí) |
| Script errors | None |
| Rendered and looked at, 390 and 1440 | Done. See `docs/prototype` |
| LCP, INP, CLS, frame rate, screen reader, measured contrast | UNTESTED |
