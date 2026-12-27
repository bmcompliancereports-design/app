# Hardin: Amaya & Elias

Interactive wedding invitation, public sample. The couple is fictional. `../manila-gallery/` is unchanged.

Open `index.html` from a web server or straight from disk. Keep `assets/` next to it.

## What the guest does

- **Opens the garden:** two choices, with music or quiet. The view passes through the garland and the couple appears between their names.
- **Touches the flowers:** they swing and drop petals.
- **Scrolls the bloom:** 40 frames of a flower opening over the date.
- **Scrolls the story:** three chapters open through a petal-shaped iris, and each photo pulls into focus. Rain parts around the finger, dust drifts, leaves swerve away.
- **Takes the photos:** a focus ring follows the finger, mouse or arrow keys. Each shot flashes, becomes a print, and the couple changes pose. Prints can be opened and saved. They are not kept after the page closes.
- **Picks a dress colour:** each colour is a flower from the garland.
- **Answers:** each guest is a sampaguita on a garland that swings when touched. It becomes the pass (image or print).

## Assets

All generated in the owner's ElevenLabs account, flow "Unfold: Amaya at Elias". Check that account's plan terms before commercial use.

| Files | Made with |
|---|---|
| `master`, `amaya`, `elias`, `hands`, `rain`, `cafe`, `forest`, `garden` | gpt-image-2.6-sunburst at 2K, `master` used as reference for the rest |
| `kuha-1` to `kuha-4` | gpt-image-2.6-sunburst, one framing and four poses. Wedding bands in `kuha-3` and the missing hair flowers in `forest` and the plain polo in `cafe` are local retouches |
| `*-mid`, `*-soft` | local pre-blurred copies, used for focus. Regenerate them when a photo is replaced |
| `couple` | `master` with background removed (birefnet) |
| `orchid`, `jade`, `magnolia`, `leaves`, `flame`, `sampaguita` | gpt-image-2.5-sunburst, transparent. `-blur` files are local blurs |
| `bloom-1`, `bloom-2` | ltx-v2-fast video, 40 frames cut out into two sheets |
| `hardin.mp3` | eleven_music_v2_5, 90 s instrumental, loops |
| Host Grotesk, DM Mono | SIL OFL 1.1, embedded |

## Tests

`node unfold/hardin/tests/hardin.test.cjs` runs 47 checks in headless Chromium: opening, bloom, story, focus, camera, reduced motion, RSVP and failures, event-day states, calendar, print, music, privacy, contrast and tap targets at six sizes, 200% text, no JavaScript, blocked storage. First view on a phone is about 880 KB, without music.

**UNVERIFIED:** real iPhone and Android, Messenger's browser, frame rate on older phones, the shutter sound (plays only while music is on), map pins, calendar import, screen readers, and how the music sounds. iPhone ignores volume set by a page, so there the music may start and stop without a fade.

## Before a real launch

1. Replace names, parents, sponsors and photos (plus their `-mid` and `-soft` copies), and edit `EVENT` plus the matching HTML text.
2. Connect `window.UNFOLD_SERVICE` and set `mode: 'connected'`. Now, answers stay on the guest's device.
3. Add `canonical`, `og:url` and `og:image` (`og.jpg`) with the final address.
4. Gift details appear only after verified accounts are added to `EVENT.gift.methods`.

## Rollback

Delete `unfold/hardin/`. Nothing else depends on it.
