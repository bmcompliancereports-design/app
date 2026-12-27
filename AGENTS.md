# Instructions for coding agents

Read before any change: `CREATIVE_MASTER.md`, `PROGRESS.md`, `DECISIONS.md`, `KNOWN_ISSUES.md`.

**Prices in section 14 of `CREATIVE_MASTER.md` are out of date.** The owner replaced them on 28 December 2026: Essential ₱4,500, Signature ₱7,500, Bespoke from ₱15,000. `public/seven/index.html` is right. "Do not invent package inclusions" still holds: use only the ones on the page.

1. The concept, Seven Ways to Open, is locked. Do not redesign, simplify or replace its artwork. No AI-made substitutes for missing pictures.
2. One phase at a time, only when the owner asks. Phases 01 to 05 are built. 06 is the personalized finale, 07 the final refinement and validation.
3. Never deploy to production without the owner's explicit approval.
4. `public/index.html` is the original opening. Leave it byte for byte as it is. Seven Ways loads it in a frame and adapts it from `seven.js`, function `meet()`.
5. The seven invitations are separate sites. Do not restyle or edit them from here. Hardin opens as its own page, never in a frame.
6. Never store a name typed by a visitor. Never send test replies to the live invitations or the Tally form.
7. No invented claims, testimonials, bestseller labels, Messenger address or policies. No payment processing. No direct competitor comparisons or guaranteed savings.
8. This repository is public. No guest data, passcodes, quotation ranges, commissions or labor rates.
9. First screen: the word Unfold readable, seven whole covers, small invitation names and not gestures.
10. Text at least 14 px, contrast AA, targets 44 px, a full reduced-motion path, native scrolling, Back always works.
11. Run `tools/test_corrections.py` and `tools/test_navigation.py` from `tools/` before handing anything over. Add checks for what you add.
