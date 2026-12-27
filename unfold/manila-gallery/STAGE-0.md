# Stage 0: Mateo at Isabel, Manila Gallery edition

Locked before code. **O** = observed in the supplied file, **A** = safe assumption, **M** = missing.

## Sentence, object, gesture
"Nagtagpo sila sa isang maulang hapon sa Escolta, sa harap ng iisang libro ng arkitektura" (O, from the supplied story).
Object: a doorway drawn only with vertical rain lines. Gesture: two doors become one.

- **Cover:** two doors, one name in each. Opening merges them.
- **Useful interaction:** the lines redraw as the entrance of the venue you choose.
- **Keepsake:** the guest pass. Each confirmed seat is one red line standing in the door.

## Tokens (hex values kept from the supplied file)
| Token | Hex | Role |
|---|---|---|
| obsidian | `#121212` | surface, text on ivory |
| sampaguita | `#F4EFE6` | text, light surface |
| tayabak | `#2E9E9A` | action and focus on dark |
| moss | `#23472B` | action and focus on ivory |
| oxblood | `#4A1C2A` | surface for people |
| dapdap | `#D9381E` | reserved: the guest's own line and the RSVP deadline |

Muted text: `#B5B1A8` on dark, `#5A5852` on ivory.
Type: Antonio 300-500 (display), Instrument Sans 400-600 (body, index). Both SIL OFL, embedded, ñ and diacritics included. Fallbacks: Arial Narrow, system sans.
Material: drawn line. Light: from above, since every line hangs from the top edge. Shadows: none.
Excluded: cards, corner radii, drop shadows, glow, gradients, uppercase mono captions, coordinates, status dots, monograms, decorative QR.

## Composition
| Screen | 390x844 | 1440x900 |
|---|---|---|
| Cover | 4 col. Doors at 26% / 74%, 39% wide. Name on the ground line of each. Greeting, open, details below. | 12 col. Doors at 30% / 70%, 25% wide. Foot row: greeting left, actions right. |
| First reveal | One door, 82% wide. Names stacked, date below. | One door, 64% wide. Names on one line. |
| Venue | Tabs, door with time inside, address, route. | Door spans 7, details span 5. |
| Receipt | Pass full width, actions below. | Pass spans 5, actions beside it. |

Reading order is DOM order everywhere. Art-led screens keep the inside of the door empty (about 40%).
Silhouette comparison: only the supplied version was available. No other suites are in this repo, so the two-suite comparison is UNVERIFIED.

## Three signature interactions
| | 1. Two doors, one door | 2. Which door today | 3. Your line |
|---|---|---|---|
| Goal | Enter, see who and when | Find venue, time, route | See that your seats are recorded |
| Input | Tap, Enter, Space | Tab tap, arrows, Home/End | Yes/No radios, party stepper |
| Prior → new | gate → open | venue A → venue B | n lines → party-size lines |
| Offsets | Line ends move to the new profile, centre-out, up to 350ms stagger. Names travel from door to door. | Line ends move to the venue's profile, left to right, up to 180ms stagger | Red line falls from arch to ground |
| Duration, easing | 1500ms, power3.inOut | 700ms, power3.out | 450ms, power2.in |
| Focus | Names heading | Stays on tab | Stays on control, then pass heading |
| Audio | None | None | None |
| Interrupted | Skip, second tap or 3000ms timeout all call `finishOpen()` | New choice starts from current line positions | Same |
| Reduced motion | Settled at once | Settled at once | Settled at once |
| Success | Unlocked, state `open`, focus on names | Address and route match the tab | Lines = party, zero when declined |

## Modules
| Module | State |
|---|---|
| Entrance, hero, couple, date, story, events, dress, people | Implemented |
| Gallery | Implemented with drawings. Photos: M, awaiting client |
| Response, pass, wishes | Implemented as a device-local sample |
| Gift | Renderer implemented, hidden. Verified accounts: M |
| Connected RSVP, dashboard, moderation, export | Awaiting backend. Adapter boundary is in place |
| Share action | Omitted until a public URL is approved |

Mode: **public sample**. To upgrade: staging backend, two-device save test, verified venue facts, approved public URL.

## Assumptions
- The supplied names are fictional sample data.
- Ceremony calendar block runs 3:00-6:00 PM, up to the reception start. Reception ends 10:00 PM (O, from the supplied .ics).
- The RSVP closes at the end of 15 Oct 2027, Manila time.
