# Hamog sa Taal · handoff

Status: **demo-ready**. Not staging-verified, not production-verified.

## Stage 0 record

- **Couple, one sentence:** Rafael proposed above Taal on a cold morning in 2025 (from the supplied story). Status: supplied sample copy.
- **Object and gesture:** fog, wiped away by hand. Cover: fog over a real photo of Taal. Useful interaction: wiping opens the invitation. Keepsake: the guest pass carries the same view, cleared.
- **Replaces:** T'nalak Dreamweaver. All weave motifs, weave wording and the kulintang score are gone. Names, parents, date, venues, sponsors and hashtag are unchanged.
- **Tokens:** hamog `#EDF1EE` surface · papel `#FAFBF9` raised · abo `#10282F` text · kulimlim `#49626A` muted · lawa `#1D5260` action · araw `#F2C34B` focus and accent.
- **Type:** Ysabeau Office (OFL), 200 to 700 with italic, Latin subset embedded.
- **Material and light:** fog; light from the upper left; no drop shadows.
- **Excluded:** weave geometry, gold hairlines, card grids, glitter, dark canvas.

### Signature interactions

| | Input | Result | Interrupted | Reduced motion | Focus |
|---|---|---|---|---|---|
| Hawiin ang hamog | Drag, or the button | Fog parts, 2.3 s | Forced open at 3 s; missing GSAP or WebGL opens at once | Opens at once | `h1` |
| Mga kulay ng kasuotan | Tap or keyboard | Strip widens: name, HEX, advice | Last tap wins | Instant | Stays on the strip |
| Guest pass | Submit RSVP | Form becomes the pass; save as image, print, edit | Draft kept across reload; blocked storage is stated | Instant | Guest's name |

## Modules

Implemented: entrance, hero, couple and parents, date and calendar, story, events, dress, people, gallery, response (device only), gift (sample only), closing and guest pass.
Awaiting client: couple's photos, real payment accounts and QR, music file (optional, `CONFIG.audioSrc`), public URL.

## Before using this for a real wedding

1. Connect a server. Replace `Tugon.load/save/clear`. Guest allocation, revocable links, moderation, dashboard and CSV export do **not** exist yet.
2. In `CONFIG`, set `mode` to `'live'`, delete `sampleNow`, replace `regalo`. Remove the visible "Sample" lines, including the ones in `#paalala`, `#rg`, `passHTML` and `passPNG`.
3. Replace the QR in `#rg` with the client's original, and test the scan.
4. Host `og-cover.jpg`, then add `og:image`, `og:url` and a canonical link with absolute URLs.

Test other dates with `?ngayon=2026-11-14T17:45:00%2B08:00`, or the real clock with `?ngayon=tunay`.

## Assets

All photos are from Pexels, resized and embedded. They are stand-ins, not the couple. Check each photo page for current licence terms.

| Use | Pexels ID |
|---|---|
| Taal, portrait and landscape (landscape graded hazier) | 8705705, 15270675 |
| Couple, bride, dance (one shoot) | 16446632, 16446631, 16446633 |
| Gallery only (other people) | 18678216, 1603884, 31044421 |

Music: original, synthesised in the browser. Fog texture, ridge drawing and monogram: made for this project.

## Test evidence (headless Chromium, synthetic data)

Passed: open by wipe and by button; small wipe stays closed; replay is silent; mute remembered; details in one tap; `?to=` and `?guest=` rendered as text; calendar times, CRLF and 75-octet folding; copy; tabs by keyboard; lightbox and Escape focus return; RSVP validation, draft, save, edit, decline, reset; wish shown only with consent; deadline closed, event day and past states; blocked storage, CDN and WebGL; reduced motion; print; contrast of at least 4.5:1 on the colour pairs tested. Layout at 320×568, 390×844, 430×932, 768×1024, 844×390 and 1440×900, plus 195×422 (200% zoom; the cover scrolls there).
Lab only: LCP 156 ms from a local file; page is about 0.67 MB gzipped.

**UNVERIFIED:** real iOS Safari, Android Chrome, Messenger in-app browser, screen readers, calendar import on a phone, Waze and Maps results (the venues are fictional), text over every possible crop, field performance, the group chat test with people.

## Rollback

The earlier T'nalak version is the zip the client supplied. It was never in this repository, so reverting this commit removes the invitation entirely.
