# Hamog sa Taal · handoff

Status: **demo-ready**. Not staging-verified, not production-verified.

## Stage 0 record

- **Couple, one sentence:** Rafael proposed above Taal on a cold morning in 2025 (from the supplied story). Status: supplied sample copy.
- **Object and gesture:** fog, wiped away by hand. Cover: fog over a real photo of Taal. Useful interaction: wiping opens the invitation. Keepsake: the guest pass carries the same view, cleared.
- **Venues:** Capilla de Hiraya and Hinabi Pavilion are sample names; a web search found no such venues.
- **Replaces:** T'nalak Dreamweaver. All weave motifs, weave wording and the kulintang score are gone. Names, parents, date, venues, sponsors and hashtag are unchanged.
- **Tokens:** hamog `#EDF1EE` surface · papel `#FAFBF9` raised · abo `#10282F` text · kulimlim `#49626A` muted · lawa `#1D5260` action · araw `#F2C34B` focus and accent.
- **Type:** Ysabeau Office (OFL), 200 to 700 with italic, Latin subset embedded.
- **Material and light:** fog; light from the upper left; no drop shadows.
- **One scene:** a single WebGL Taal sits behind the whole page and moves through one day with the scroll: dawn (cover), clearing fog (story), golden afternoon (ceremony), night with house lights (reception, sponsors), new dawn (wishes, gift, close). Edit `ORAS` for the light and `HINTO` for what each section shows.
- **Text hierarchy:** one leader per screen, five shared levels (`--a1` title 46/84, `--a2` item 30/44, `--a3` key answer 23/28, `--a4` body 19/21, `--a5` note 17; phone/desktop px). Weight rises as important text gets smaller. The answer a guest needs (parents, days left, reply deadline, dress code) is never set as a note. Events read: what, when, where, action.
- **Languages:** Filipino is the original; `EN` in the script holds the English pair of each line. Edit both together; a line with no pair stays in Filipino. Default is Filipino, then the guest's last choice. On a hosted site, `?lang=en` opens in English. Guest wishes stay in the writer's words, with a translation under the three samples. New guest messages are not translated.
- **Sun, moon, lanterns:** the sun sets behind the far land during the ceremony, the moon rises for the reception, and each wish is a lantern on the lake. A guest who answers gets the brightest one, on their own device only.
- **Excluded:** weave geometry, gold hairlines, card grids, glitter, dark canvas.

### Signature interactions

| | Input | Result | Interrupted | Reduced motion | Focus |
|---|---|---|---|---|---|
| Hawiin ang hamog | Drag, or the button | Fog parts, 2.3 s | Forced open at 3 s; missing GSAP or WebGL opens at once | Opens at once | `h1` |
| Mga kulay ng kasuotan | Tap or keyboard | Strip widens: name, HEX, advice | Last tap wins | Instant | Stays on the strip |
| Bilang ng araw | Scroll to the date | Days left stand behind the volcano | Fades as you scroll on | Same, still | None |
| Sumulat sa hamog | Draw with finger or mouse (optional; typed message is the accessible path) | Drawing is kept on the guest pass, and in the wishes with consent | Draft kept across reload | Same | None |
| Eng / Fil | Tap | A bank of fog crosses the screen; text returns in the other language at the same place | Last tap wins | Instant | Stays on the switch |
| Mga parol sa lawa | Tap a lantern at night | Opens that wish, drawing included | Escape or X closes | Same | Returns to the lantern |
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

Music: a 60 second guitar track generated with ElevenLabs Music (`eleven_music_v2_5`) on the client's account, embedded as 56 kbps mono MP3. Check that plan's licence before commercial use, or set `CONFIG.audioSrc` to a licensed file. Night crickets are synthesised.
Fog texture, depth and light maps (traced from the two Taal photos) and monogram: made for this project. Night lights are drawn; the photos are daytime.

## Test evidence (headless Chromium, synthetic data)

Passed: open by wipe and by button; small wipe stays closed; replay is silent; mute remembered; details in one tap; `?to=` and `?guest=` rendered as text; calendar times, CRLF and 75-octet folding; copy; tabs by keyboard; lightbox and Escape focus return; RSVP validation, draft, save, edit, decline, reset; wish shown only with consent; deadline closed, event day and past states; blocked storage, CDN and WebGL; reduced motion; print; contrast of at least 4.5:1 on the colour pairs tested. Layout at 320×568, 390×844, 430×932, 768×1024, 844×390 and 1440×900, plus 195×422 (200% zoom; the cover scrolls there).
Also passed: drawing, its draft, consent and reset. Text contrast measured on rendered pixels at 802 text positions in Filipino and 812 in English while scrolling, at 390×844 and 1440×900: none below 4.5:1 (3:1 for large text), taken at the 5th percentile.
Languages: every visible line and label changes and returns; choice remembered; typed RSVP text, reading position, pass, saved image and calendar file follow the language. The English was written by the studio's AI assistant and needs a read by the couple.
Music: real audio signal measured after opening; pause, resume, blocked autoplay (starts on the next tap) and the Web Audio fallback all pass. The track itself has not been listened to by a person yet.
Page is about 1.17 MB gzipped, over the 1 MB target because the music is embedded in the single file. The scene runs at about 30 fps when idle, stops when covered or hidden, and lowers its resolution on slow devices. Real-phone smoothness is not measured.
Tilt works only where the browser needs no permission (Android, on a real HTTPS site). On iPhone and in the Claude preview, depth follows touch or mouse.

**UNVERIFIED:** real iOS Safari, Android Chrome, Messenger in-app browser, screen readers, calendar import on a phone, Waze and Maps results (the venues are fictional), field performance, the group chat test with people.

## Rollback

The earlier T'nalak version is the zip the client supplied. It was never in this repository, so it cannot be restored from here. The first Hamog version (before the full-day scene) is commit `bfa6729`.
