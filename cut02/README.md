# G. Studio — Backwards — Cut 02 (timing preview)

**Status: review cut, not a release master.** Bons's new VO recording is not in the package, so
this is the timing preview the brief asks for: phrase captions on estimated VO timing, picture
locked to that timing, music, SFX and room tone. **No VO.** Three heroes are labelled placeholders. Cut 01 is untouched.

## Files
| File | What |
|---|---|
| `GStudio-Backwards-Cut02_TIMING-PREVIEW.mp4` | 1080×1920, 30 fps, H.264 + AAC 48 kHz, 101.2 s (3036 frames) |
| `GStudio-Backwards-Cut02_TIMING-PREVIEW.srt` | 30 phrase captions, max 2 lines (burned into the MP4 as well) |
| `project/index.html` | Editable composition. `seek(t)` is a pure function of time. Caption text and timing are in `CAPS`; scene times are in the `add(...)` rows. Open it in a browser to preview. |
| `project/render.mjs` | `node render.mjs out.mp4 4` renders frames with Playwright (4 workers); `--stills t1,t2,…` makes a contact sheet. |
| `project/prep.sh` | Rebuilds the three clip frame sequences from the original process clips. |

## Edit map (seconds, as rendered)
| Time | Beat | Source |
|---|---|---|
| 0.0–3.0 | Frame one: GABAY phone "What do you need today?", dry tap 0.30, pull out on "backwards", still moving at the cut | Real GABAY capture (from the 9×16 reel, frame 189) |
| 3.0–7.3 | Card rectangle becomes the frame around Bons; slow pullback | Portrait from the founder doc reel, 26.2 s |
| 7.3–10.1 | Graphite: the drawn eye lands where Bons's eye was | Graphite-Study 0.8–3.6, natural speed |
| 10.1–11.1 | "screen": interface at working distance | The Written Word capture |
| 11.1–15.2 | "canvas": painter from behind, hand + knife visible, cut before the turn | Studio-Painters 0.6–4.7, 3:4 matte, "Process illustration" |
| 15.2–18.2 | Watercolor | Watercolor-Study 1–4, 3:4 matte |
| 18.2–20.4 | AtelierBook | **PLACEHOLDER** |
| 20.4–25.8 | Award: "Editorial recreation" label, slow push to the work, credit + title, a separate victim-blaming beat, wheel into a circular crop, grid draws | Newspaper recreation (photo region only) |
| 25.8–28.4 | Grid; one sideways shift skips a column on "snakes" | BuildQuote **PLACEHOLDER** |
| 28.4–32.7 | Written Word scroll accelerates and brakes | The Written Word capture |
| 32.7–37.4 | Typeset words from the VO; one traced branch ends on the GABAY "Hanapin" button | Fallback from the brief (no newsletter pages) |
| 37.4–44.4 | GABAY whole, then search detail, then phone edge | Real GABAY capture |
| 44.4–55.6 | Printed Citizen's Charter; drift stops dead at 48.45 ("may kulang kang dala"); holds through "another day off work" and the breath | Real GABAY capture |
| 55.6–63.0 | Back to Bons, then "Find a Service" at thumb scale with a ring on the real button | Real portrait + GABAY phone |
| 63.0–66.6 | "Picture the person" | Yellow portrait from the 9×16 reel, 20.6 s |
| 66.6–72.6 | Villa Solara whole, then title crop on a brand-sampled field | Doc reel 0.3 s |
| 72.6–78.6 | LaundryLane whole, then headline | 9×16 reel 4.0 s |
| 78.6–81.0 | Project BANTAY | **PLACEHOLDER** |
| 81.0–92.6 | GABAY on frame-one coordinates, pulls out to the whole design, then "Then I work backwards" retraces into the question and stops dead at 91.2 | Real GABAY capture |
| 92.6–96.8 | Warm paper, captions only, no teaser copy | — |
| 96.8–97.2 | Frames 2904–2915: black, sound fully cut | — |
| 97.2–99.7 | Frame 2916: the single hit. Mer-Nel's wordmark + heart cakes, 75 frames | Repo branch `claude/mernels-cakehouse-gstudio` assets |
| 99.7–101.2 | G. Studio lockup, 45 frames, impact decays | 9×16 reel end card |

## Missing sources (one request)
Needed to turn this into the release master:
1. **Bons's VO recording** for the Cut 02 script (one take, phone-quality is fine for timing). Without it nothing is synced to real speech.
2. **Hero art, original files:** GABAY cover/phone (the current one is upscaled from a 110 px-wide reel frame), Project BANTAY, AtelierBook, BuildQuote, Villa Solara (`F1A409AB…PNG`), LaundryLane cover.
3. **Ang Saligan / Ang Lunduyan pages** and the **Timbangan ng Katarungan flowchart**, to replace the typeset fallback at 32.7–37.4.
4. **A sharp founder portrait.** The current ones come from 720p reel frames.
5. **The 28EA0C91… reference reel** (not in the package; the stacked-panel move was not borrowed).

Cardboard could not be used: the plan has no credits left (create_project and list_projects both refused).
The HyperFrames CLI refused to start (its plugin manifest has no release version), so the film was built
with the same render principle (a deterministic `seek(t)` page rendered frame by frame).

## Sound (measured on the encoded MP4)
- Music: Mixkit #419 "Pilates and Yoga" (Arulo). Its low tone (spectral centroid ~750 Hz) leaves room for consonants. Dips 8 dB from "may kulang kang dala" (47.2) through the breath (55.6), then returns by 57.0. Hard cut at 96.8.
- Integrated −16.3 LUFS, true peak −4.8 dBFS (stereo and mono). The 96.85–97.15 black is digital silence (−91 dB). The hit at 97.2 peaks at −6 dB.
- Licence: mixkit.co still lists the "Stock Music Free License", but the terms load by script and could not be read here. Open https://mixkit.co/license/#musicFree and confirm before publishing. Credits are in `CREDITS.txt`.
- Re-mix to −16 LUFS once the VO is in: VO first, SFX next, music ducked 8–12 dB under the voice.

## Headphone checks
00:00.30 opening tap · 00:15.20 paint-to-paper cut · 00:54.40–00:55.60 day-off pause · 01:31.20 callback stop · 01:37.20 final impact
