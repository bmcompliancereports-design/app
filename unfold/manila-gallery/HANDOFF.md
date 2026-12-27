# Handoff: Mateo at Isabel, Manila Gallery edition

Status: **demo-ready**. Not staging-verified, not production-verified. Nothing was deployed.

| File | Purpose |
|---|---|
| `index.html` | The invitation. One file, about 275 KB, no external requests |
| `og.png` | 1200x630 share image. Needs an approved absolute URL in the head |
| `STAGE-0.md` | Design record and three signature interactions |
| `tests/unfold.test.cjs` | Browser tests: `node unfold/manila-gallery/tests/unfold.test.cjs` |

## What changed from the supplied file
Removed as release blockers or false claims:
- GCash, Maya and bank numbers, and the drawn QR that was not a payment code.
- "Live wishes wall", "Naipadala na ang iyong RSVP", and attendance counts shown beside wishes. Data never left the browser.
- Wish timestamps from November 2027, after the RSVP deadline.
- The map coordinates. They were unverified, and one point was shown for two venues in different cities.

Fixed: RSVP no longer needs a message; the gate no longer starts music; dialogs restore focus; the calendar has UIDs, both venues and a correct reception address; past dates no longer sit at 00:00; `?guest=` works beside `?to=`.
Rewritten: the English hero copy is gone and labels are natural Filipino. Names, parents, sponsors, story text, times, addresses, dress palette and hashtag are unchanged. "&" between paired names is now "at".
Changed: typefaces. Colour hex values are kept.

## Test evidence (headless Chromium, synthetic data)
| Area | Result |
|---|---|
| 40 automated cases: interactions, RSVP states, time states, calendar, copy, gallery, sound, privacy | Pass |
| 320x568, 390x844, 430x932, 768x1024, 1440x900, 844x390 with a long name: overflow, 44px targets, AA text contrast | Pass |
| 200% text, reduced motion, no JavaScript, GSAP removed, storage blocked | Pass |
| Calendar parsed by an independent iCalendar library | Pass |
| Print layout and pass image | Checked by eye |
| iOS Safari, Android Chrome, Messenger in-app browser | UNVERIFIED |
| Import into Google and Apple Calendar | UNVERIFIED |
| Maps and Waze destinations, venue entrances, church booking | UNVERIFIED |
| Sound by ear, screen reader pass | UNVERIFIED |
| Blind test, link preview in a chat | UNVERIFIED |
| Connected saves, two devices, over-allocation, expired access, export | UNVERIFIED, no backend |
| Field LCP, INP, CLS | No field data |

## Craft self-score: 89/100 (provisional, one reviewer)
| Category | Score | Observation |
|---|---|---|
| Originality 25 | 23 | One material draws the cover, story, venues and pass |
| Hierarchy 20 | 18 | Names, date and one main action are clear at 320px |
| Guest usability 25 | 22 | Route is two taps from the cover, one on event day. No guest has tried it yet |
| Motion and sound 15 | 13 | Every morph resumes from where the lines are. Sound not judged by ear |
| Resilience 15 | 13 | Works without GSAP, storage or JavaScript. No real phone tested |

## Assets
| Asset | Source | Licence |
|---|---|---|
| Antonio, Instrument Sans | Fontsource packages, subset | SIL OFL 1.1 |
| GSAP, ScrollTrigger 3.12.5 | npm `gsap`, embedded | GSAP standard licence |
| All drawings, `og.png` | Generated in code for this piece. Abstract, not records of the real buildings or flowers | Original |
| Sound | Chord progression from the supplied file, plus synthesised rain | Original |

## Needed before real guests
1. Confirmed facts for both venues, including entrances, and photo files for the gallery.
2. A backend exposing `resolveInvite`, `readResponse`, `saveResponse`, `listApprovedWishes` through `window.UNFOLD_SERVICE`, then `EVENT.mode = 'connected'`. Dashboard, moderation, export, retention and access policy belong to that backend.
3. Verified gift accounts and original QR files, if the couple wants the section.
4. An approved public URL for the canonical link and share image.

## Rollback
This is a new folder and replaces nothing. Keep serving the previous file, or revert this commit.
