# Materials (Phase 03)

**How it works.** One WebGL2 context draws a cover from its own photograph, then copies the frame to the sheet. Every movement is worked out from time alone. It starts and ends on the untouched picture, then stops. Masks were made from the covers' own colours by `tools/make_masks.py`. No image was generated.

**Test status.** VERIFIED in headless Chromium with software rendering, at 390 x 844 and 1440 x 900. UNTESTED on a real phone. Real frame rate is unknown.

**Recording.** `docs/recordings/seven-materials-phone.mp4`. Drawn frame by frame at 30 a second from the real page. It shows the design of the motion, not the speed of a phone.

| | Movement | Mechanism | Length | Original assets | Touch or mouse | Limits |
|---|---|---|---|---|---|---|
| Habí | The cord is plucked, the bow draws in, its shadow opens, then it settles | The cord bends in its own layer. Only cloth right under it shifts, by about two pixels | 1.4 s | Cover, cord cut from it | Plucks where you touch | The shadow is new. It is drawn from the cord's own shape |
| Hamog | Drops gather, slip, stop and slip again | Procedural drops bend the photograph behind them and leave a clearer path | 4.0 s | Cover | Drops run from the end of your wipe | The drops are procedural, not photographed |
| Escolta Nocturne | Light crosses the brass. The dial gives a small tick | Ticks and light are separated, so the ticks turn and the light stays put | 1.6 s | Cover | Same light, and the dial follows your finger | Ticks soften slightly while turning. The door never turns |
| Amalfi | The parasol's shadow moves with the sun, and the cloth edge stirs | The ground under the old edge is lit again with its own orange | 5.6 s | Cover | Starts on touch | The shadow lying across the chair stays still. The parasol cannot turn |
| Hardin | Five vines, the beads, leaves and flowers move separately. One magnolia opens slightly | Each has its own hinge, weight and delay | 6.4 s | Cover | Starts on touch | No separate flower layers exist, so movement is kept small |
| Casa Intramuros | Someone walks past inside. The capiz dims, and light in the gap changes | Only capiz and gap are lit. The wood gets light, never movement | 4.4 s | Cover | Starts on touch | The passer-by is a soft shadow, not a photograph |
| Casa de Piedra | Low sun crosses the paper, the free edge lifts, light crosses the wax | Relief is read from the photograph | 2.6 s | Cover, seal cut from it | Starts on touch | Flowers and tape do not move. The seal's shadow is drawn |

## Order and restraint
- Never more than two at once. Measured: two at most, across all five sheets.
- A sheet wakes 1.75 s after you settle on it. The second work follows 1.5 s later.
- Each may repeat, at intervals of about 5 to 10 s, three times at most. Then it rests until touched.
- Leaving a sheet or hiding the tab stops it.

## Fallbacks
- **Reduced motion:** no ambient movement. Covers still open.
- **No WebGL2, or the context is lost:** the still photograph stays. Covers still open.
- **Slow device:** resolution drops first. If frames still take over 55 ms, ambient movement switches off for the visit.
