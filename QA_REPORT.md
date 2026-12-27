# QA report, Phases 02 to 04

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

## Phase 04

Run at 390 x 844 and 1440 x 900. Invitation pages were replaced by a stand-in during these tests.

| Check | Result |
|---|---|
| Close view opens from a closed cover, and Back returns to the same place | Pass, both sizes |
| Forward opens it again | Pass |
| Invitation opens at its real address with its parameters | Pass |
| Back from the invitation: same close view, same place behind it | Pass |
| Suggestion after returning, and the cut lands on the right sheet | Pass |
| Back after a cut returns to the invitation before it | Pass |
| Escape closes the close view | Pass |
| Different order: Amalfi, then Casa de Piedra, then Habí | Pass |
| All seven explored leads to the blank card | Pass |
| Links with `&look` and `&open`. Hardin as its own page | Pass |
| Invitations loaded during the whole walk | 3, one at a time |
| Touch gestures from Phase 02, run again | Pass |
| Script errors | None |
| Safari, Messenger's browser, screen reader | UNTESTED |

## Real Safari height, 393 x 695
| Check | Result |
|---|---|
| Entrance at seven moments, five sheets closed and opened | Looked at, corrected twice |
| Actions on opened covers cut off or covered | None, at 393 x 695 and 390 x 844 |
| Navigation walk and touch gestures, run again | Pass |

## Correction pass, 27 December 2026

Earlier tables above are kept as history. **Correction to them:** some navigation checks marked Pass only proved that a value was present, not that it was right. They were rewritten and run again.

| Check | Result |
|---|---|
| `test_corrections.py`, thirteen groups, exact comparisons | 482 of 482 pass before the first screen was recomposed |
| After it: first screen at ten sizes, opening, index, Back, slow browser, navigation | All pass |
| Covers stay shut when the browser is slow, frame times 0, 40 and 120 ms late | Pass. 11 failures before the fix |
| `test_navigation.py`, 390 x 844 and 1440 x 900 | 46 of 46 pass. Invitation websites replaced by a stand-in |
| Same checks on the reviewed commit `94489de` | 131 of 331 fail, so the tests do detect the faults |
| Touch gestures on all seven, short tries, vertical swipe | Pass |
| Labels and words at nine sizes | Pass at seven. Tight at 320 x 568 and 844 x 390 |
| Entrance and every sheet at 393 x 695 | Pass |
| Script errors | None |

Details in `CORRECTIONS.md`. Real websites: see the table below.

### Real invitation websites, separate from the stand-in tests
Opened on 27 December 2026 in a cloud browser at the addresses the collection uses. First screen only. No form was sent.

| Invitation | Loaded | Seen on its first screen |
|---|---|---|
| Habí | Yes | "Ninang Cora", 3 seats |
| Hamog | Yes | Names, open button |
| Escolta Nocturne | Yes | "Our guest", admit 2 |
| The Amalfi Beach Club | Yes | Title, Roll the film |
| Hardin | Yes | Names, two open buttons |
| Casa Intramuros | Yes | Doors, open button |
| Casa de Piedra | Yes | "Tita Cora", 2 seats |

## Phase 05, 28 December 2026
| Check | Result |
|---|---|
| `test_corrections.py`, fourteen groups | 601 of 601 pass. After the last layout change the studio, index, paper and back groups were run again and pass |
| New `studio` group, now nine sizes, 320 to 1920 wide | All pass after the last change. Navigation, places in reach, prices whole and aligned, no text under 14 px, nothing off screen, seven feature screens, link builder, nine questions, reduced motion |
| `test_navigation.py` | 46 of 46 pass |
| `test_hands.py`, `test_entrance.py` | No script errors. 844 x 390 is still tight |
| Real iPhone, Messenger's browser, screen reader | UNTESTED |
| A reply delivered end to end | UNVERIFIED. No reply was sent |

## Commercial revision, 28 December 2026
| Check | Result |
|---|---|
| `test_corrections.py`, all fourteen groups | 627 of 627 pass |
| `test_navigation.py` | 46 of 46 pass |
| Three prices seen together after tapping Rates & Details, nine sizes, 320 to 1920 wide | Pass |
| Each package opens with all its lines inside the screen: 17, 17 and 13 | Pass |
| No earlier price left in `/seven/` | Pass |
| Replies, guest pages and list downloads of four samples | Checked against a local, empty copy of the database. Live service UNVERIFIED |
