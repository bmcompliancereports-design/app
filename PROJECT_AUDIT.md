# Project audit (Phase 01)

Status words follow CREATIVE_MASTER.md, section 03.

## Source and production

| | Commit | Status |
|---|---|---|
| Production, unfold-gstudio.vercel.app | `a4aac17` | VERIFIED. Older than the source |
| Latest source before this phase | `dc5bbde` | VERIFIED. Adds prices, process, questions, closing copy, Hardin on its own page |
| Seven Ways prototype | branch `seven-ways` | Preview only |

**They do not match.** The opening animation has the same timing and code in both.

## Inventory

- **Framework:** none. One static page, `public/index.html`, with plain HTML, CSS and JavaScript.
- **Dependencies, lockfile, install, build:** none. Vercel serves `public`.
- **Entry point:** `public/index.html`. Paper and timing at lines 261 to 401, gestures 417 to 476, films 478 to 529, sound 531 to 547, invitation room 549 to 595.
- **Opening:** `seek(t)` draws any moment. CSS 3D, six panels, one video for all frames, sound made in code.
- **Inquiry:** Tally form `rDEQ6R` with `?from=` labels. The form opens. No test entry was sent.
- **Assets:** see `ASSET_MANIFEST.json`.

## The original, run locally (VERIFIED in headless Chromium)

Opening, skip, replay, scrolling, card, invitation, Back. Screenshots at 390, 430 and 1440 are in `docs/baseline`.

## The seven invitations

Six were matched to their live files earlier the same day. Hamog's live file is newer than GitHub, so the live file was used. All seven were run at 390 x 844 and opened with their main button. See `docs/baseline/invitations-before-and-after-gesture.jpg`.

| Invitation | Opening screen | Main action | What was seen |
|---|---|---|---|
| Habí | Blue cloth, tied cord, guest name | Pull the thread | Cloth parts at the cord, then a loom appears |
| Hamog | Lake under mist, names | Buksan ang imbitasyon. Its text also says to use a finger | Mist clears over Taal |
| Escolta Nocturne | Green doors, brass dial, guest name | Touch the dial | Doors open on a skyline and a 16:00 dial |
| The Amalfi Beach Club | Orange title card | Roll the film | Cuts to black, names appear |
| Hardin | Flowers over names | Buksan nang may musika, or nang tahimik | Flowers move past, the couple comes into focus |
| Casa Intramuros | Wood and capiz doors | Buksan ang Imbitasyon | Text leaves, doors open, couple in the sala |
| Casa de Piedra | Specimen card with wax seal | Break the seal | Paper wall, names, plant shadows |

All couples are fictional samples. All work on a phone-sized screen. Navigation: each is its own website. Hardin must not be framed.

**RSVP:** Habí, Escolta, Amalfi and Intramuros point to a shared database. Piedra points to a Tally form. Hamog (public page) and Hardin keep replies on the phone only. No reply was sent, so delivery is UNTESTED.

## Proposed architecture

1. One list, `registry.js`. Count, order, index, sheets and last page come from it. **Built in the prototype.**
2. Each way of opening is one function of progress from 0 to 1. One clock runs them all. **Built.**
3. No library is needed so far. GSAP and Three.js are not installed.
4. The original opening runs untouched in its own page. Phase 03 should decide whether to keep that or join them.
