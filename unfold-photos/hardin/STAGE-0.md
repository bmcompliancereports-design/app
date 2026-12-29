# Stage 0: Hardin (Amaya & Elias)

Sample invitation with fictional names. Written before the page code.

**Bold idea:** Isang gabi, isang hardin. The page is a dark garden and the guest is what makes it bloom: opening, scrolling, touching and answering each open a flower.

**Reference:** the botanical photographer site the client attached. Kept: near-black ground, photoreal garland hanging into a giant lowercase grotesk wordmark, small mono clock, sparse nav, large light intro text, soft overhead light. Not copied: its photos, name, or layout code.

| Decision | Lock |
|---|---|
| Ground | `#111111`, matched to the black in the photos |
| Text / action | Ivory `#F4EFE6`; jade `#4FC3B8` only for focus, selection and confirmed states |
| Type | Host Grotesk (wordmark, headings, text), DM Mono (clock, years, times) |
| Photos | One fictional couple, AI-generated, same faces in every scene |
| Flowers | Waling-waling oxblood orchid, tayabak jade vine, magnolia, flame lily, anthurium, sampaguita |
| Sound | One original instrumental, off until the guest chooses it |

## Signature interactions, with at least two tests each

1. **Pagbukas.** The camera passes through the garland, the names part and the couple rises between them. Tests: a double tap or a skip ends in one settled state; a stalled animation still opens within 3000 ms.
2. **Pamumukadkad.** Scrolling opens a real flower frame by frame, then each story chapter opens through a petal-shaped iris. Tests: scrolling back closes it to the same frame; reduced motion shows the finished flower and all three chapters with no pinning.
3. **Kuwintas.** Each confirmed guest is a sampaguita strung on a garland that swings when touched, and it becomes the pass. Tests: party of 1 to 4 gives 1 to 4 blooms; reload and edit restore the same garland.
4. **Kunan mo sila.** The guest is the photographer: a focus ring sharpens what it touches, each shot flashes, prints, and moves the couple to the next of four poses. Tests: the photo is sharp only where the guest points; a fast double press is one shot; keyboard only works; reduced motion shoots without a flash.

## Facts (unchanged from the first version)

Sunday 14 Nov 2027. Ceremony 3:00 PM, San Agustin Church, Intramuros. Reception 6:00 PM, Palacio de Memoria, Parañaque. RSVP until 15 Oct 2027, party of up to 4.

## Limits

No payment details, no endorsements, no backend. RSVPs stay on the device and the page says so.
