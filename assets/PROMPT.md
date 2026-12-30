# G. STUDIO UNFOLD: "ONE THREAD" COMMERCIAL
Build one finished 9:16 Reel. Work in the order given. Do not redesign.

## OUTPUT
1080x1920, 60 fps, 2100 frames (35.000 s), H.264 yuv420p, AAC 48 kHz
stereo 320k. File: out/unfold-one-thread.mp4

## AUDIO: FINISHED AND LOCKED
Use assets/audio_final.wav. Voice, music and all four foley sounds are
already mixed and mastered: 35.000 s, about -14 LUFS, -1 dBTP.
Mux it as it is. No retiming, trimming, ducking, EQ or normalisation.
Do NOT call ElevenLabs. Generate no voice, music or sound effects.
Foley already in the mix, so the picture must hit these frames:
  f498 thread goes slack    f1439 cord tightens
  f1560 knot releases       f1589 loom starts
Source sounds are in assets/foley/, for reference only.

## THE IDEA
One continuous terracotta thread carries the film. It underlines, tangles,
goes slack, becomes a link, becomes the Habi cord, unties, and underlines
the final URL. It is the only decorative device. No particles, glows,
light leaks, glitches, slices, floating phones, bubbles or device frames.

## LOCKED DESIGN
Linen #F5F1E9 / #FBF9F4. Espresso #211D19. Terracotta #B93620.
Subtitles: Georgia Regular, key word in Georgia Italic, ALWAYS 38px.
  One style object. Never scale a subtitle or its parent.
  Centered, max width 820px, max 2 lines, last baseline at y=1440.
  Espresso on light scenes, linen on dark scenes. No box, pill or shadow.
Display: Bodoni with Georgia fallback, as on the site. 84px lockups.
UI labels: Inter.
If real Georgia is unavailable, STOP and tell me. Do not substitute.
Captures are full-bleed 1080x1920. Never shrink or frame one for a caption.
Keep essential text within x 90-990 and y 250-1500.
Subtitles match the voiceover word for word. When a display lockup already
shows the spoken line, hide the subtitle.

## MEASURED VOICE MAP (frames at 60 fps)
0-174      Two words have complicated weddings for decades.
205-271    And family.
309-380    Does that include the kids?
404-470    Extended relatives?
474-498    Pause
498-528    SIGH
539-646    The guessing game ends today.
673-823    Introducing a more intelligent invitation.
840-1131   Now, your guests, like Ninang Cora, receive an exclusive,
           personalized link.
1153-1329  Her exact name. Her exact number of reserved seats.
1349-1416  Zero confusion.
1439-1558  WHISPER: She simply pulls the digital thread...
1558-1589  Pause
1589-1688  ...and the invitation unfolds.
1710-1874  Flawless weddings start with flawless invitations.
1899-2052  Comment UNFOLD to experience it yourself.
2052-2100  Music rings out
Only voiceover words, real site text and the end card copy may appear.
The envelope reads "Ninang Cora & Family". Invent no other names.

## SHOTS

ACT 1: THE CLUTTER
S1 f0-204. Linen paper, extreme close on an envelope address line:
  "Ninang Cora" in display serif. Moving from frame 0: slow push,
  scale 1.00 to 1.05. Leave a conspicuous gap below the name.
S2 f205-308. "& Family" sets into the gap. The thread enters from the
  left and underlines "& Family", landing at f271.
S3 f309-497. Two margin notes appear around the address:
  "the kids?" at f309, "extended relatives?" at f404. The thread loops
  around them, tighter each time, until the frame feels uncomfortably full
  by f470. Hold f474-497.

HERO BEAT 1: THE SIGH
S4 f498-538. On the first frame of the sigh the thread loses tension. Its
  loops drop and straighten into one horizontal line, taking the words with
  them. An espresso matte follows that line down and fills the frame by
  f528. Hold plain espresso and one still thread to f538.
S5 f539-672. Lockup in linen: "The guessing game / ends today."
  "ends today." is terracotta italic. The thread rests beneath it.

ACT 2: THE ANSWER
S6 f673-839. The thread pulls the espresso away like a cloth and reveals
  the live hub. The seven real covers rise in sequence as the thread
  passes under each one, 5-frame stagger. Finish by moving into Habi
  until its cover fills the frame.
S7 f840-1152. Full-bleed Habi. The thread becomes the underline of a
  large typeset link, Inter 44px: ?guest=Ninang+Cora&seats=3
  Characters appear f880-1010. At f1020 the real cover changes from
  "Our guest / 2 seats" to "Ninang Cora / 3 seats". Cut between the two
  REAL captured states. Never fake this text.
S8 f1153-1348. Macro on the real cover. "Ninang Cora" f1153-1235, then one
  uninterrupted move down to "3 seats", settling at f1300.
S9 f1349-1438. Hard cut to Habi's real reply section with 3 seats held.
  If the page does not show 3, use the "3 seats" macro instead.

HERO BEAT 2: THE WHISPER
S10 f1439-1557. Hard cut to a macro of the live Habi cord. Nearly still.
  The cord tightens slowly under a pull. No zoom punch.
S11 f1558-1588. During the pause the knot lets go, starting at f1560.
S12 f1589-1709. The real Habi loom weaves TALA, then ELIAS, retimed to
  fit. Weaving must be legible. Ease into the schedule scroll.

ACT 3: THE COLLECTION
S13 f1710-1873. Seven real openings, each shown mid-gesture.
  Lengths in frames: Habi 28, Hamog 27, Escolta 25, Amalfi 23, Hardin 22,
  Casa Intramuros 20, Casa de Piedra 19. Total 164.
  ONE camera direction. Scale only increases inside every shot, about
  1.02 to 1.12. Never ease to zero at a cut. Match the outgoing and
  incoming speed. Motion blur: blend 2 neighbouring frames at each cut.
  Do not show the bespoke materials.
S14 f1874-2099. Espresso end card, centered inside the middle 3:4.
  "G. Studio Unfold."  (Unfold. in terracotta italic, display size)
  "Experience all seven live."
  unfold-gstudioph.netlify.app
  COMMENT "UNFOLD"
  Everything is readable by f1920. The thread underlines the URL at f1960.
  Hold to the last frame. No fade-out, no logo sting.

## MOTION
Position and scale are pure functions of time in seconds, so 30 and 60 fps
match. Entrances: cubic-bezier(.22,1,.36,1), the site's own easing.
Thread tension: a precomputed critically damped spring with no bounce,
except one small settle on the sigh. Draw the thread as an SVG path with
stroke-dashoffset, 7px wide.

## CAPTURE: ONE SCRIPT, ONE RUN
One Playwright script, one browser, parallel pages. Save to assets/cap/.
Viewport 540x960 at deviceScaleFactor 2 gives native 1080x1920.
Use deviceScaleFactor 4 for the name, seats and cord macros.
Hide the Netlify badge, the sticky quote button and any cookie bar. Change
nothing else on the page.
Step the page clock for animations, so every frame is exact. No real-time
screen recording.
Sources:
  Hub        https://unfold-gstudioph.netlify.app/
  Habi A     https://habi-loom.vercel.app/
  Habi B     https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3
  Hamog      https://hamog-gstudio.vercel.app/
  Escolta    https://escolta-nocturne-dial.vercel.app/
  Amalfi     https://amalfi-beach-club.vercel.app/?demo=clean
  Hardin     https://hardin-gstudio.vercel.app/
  Intramuros https://casa-intramuros-gstudio.vercel.app/
  Piedra     https://casa-de-piedra-nine.vercel.app/
Do NOT use ?to=ninang-cora. It does not work.
Capture sequences only for the Habi untie and weave, and about 40 frames
for each of the other six openings. Everything else is a still.
Assert that Habi B reads "Ninang Cora" and "3 seats" before continuing.

## FAST EXECUTION & RENDER BUDGET
1. Capture ONCE and cache. If a file exists, skip it. Never reopen a
   browser for a design tweak. Re-capture only a file that is broken.
2. Remotion with plain transforms, opacity, clip-path and SVG.
   No WebGL, no live blur, no backdrop-filter, no per-frame layout reads.
   Any blur is baked once into an image.
3. Store sequences as high-quality JPEG at final size. Preload them.
4. Before any video, render ONLY these stills:
   0:03, 0:08.5, 0:12, 0:19.5, 0:25, 0:30, 0:33.
   Put them on one contact sheet, look at it, fix everything in ONE pass.
5. Render ONE proxy: a second composition at 540x960, 30 fps, sharing the
   same time-based components. Check cuts, sync and burst speed. Fix in
   ONE pass.
6. Render ONE final at 1080x1920, 60 fps, --concurrency=100%, x264 preset
   fast, CRF 16. Mux audio in FFmpeg without re-encoding the video.
7. Maximum two correction passes in total. No unrequested refinements.
   If something still fails, deliver it and tell me exactly what.
8. If a step errors twice for the same reason, stop and report it.

## DONE WHEN
- ffprobe confirms 1080x1920, 60 fps, 2100 frames, 35.00 s, audio present.
- Final audio peaks at or below -1 dBTP and stays within 0.5 LU of -14.
- Subtitles are 38px in every scene.
- The sigh release starts on f498 and the knot releases at f1560.
- No frozen frame at any cut in S13.
- No watermark, badge, black tail or placeholder.
- Total ElevenLabs requests: zero.
Report the file path, the checks with real results, and anything missing.
