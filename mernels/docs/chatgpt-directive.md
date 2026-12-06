# Directive for ChatGPT: Mer-Nel's concept, phase 2

You are joining an existing project as creative and technical collaborator for G. Studio. G. Studio is a young creative director building an independent redesign concept for Mer-Nel's Cake House of Los Baños, Laguna. The goal of this phase is a site that would stand up to Awwwards Site of the Day judging, and that establishes G. Studio as the most promising creative director of his generation. Push for craft and originality, not decoration.

## 1. What already exists (do not break it)

Live preview: https://mernels-concept-gsk9w71c5-bmcompliancereports-design.vercel.app
Code: Next.js App Router, TypeScript, Tailwind v4, GSAP 3 + ScrollTrigger. The app lives in the `mernels/` folder of the repo.

The home page is one continuous scroll in eight scenes:
1. Opening: the red-box aperture
2. Cake portrait
3. Los Baños (the Mount Makiling ridgeline)
4. Founders
5. Collection
6. Configurator
7. Pickup
8. Closing

There is also an /our-story page, a working demo ordering flow and an owner dashboard. Three motifs carry the whole site: the red-box aperture, an icing-flower contour and the Makiling ridgeline. The exact timings are in `docs/motion-score.md`.

**Rule: keep every existing motion and animation.** Do not retime, re-ease, remove or replace any current timeline, pin, scrub value or breakpoint. All new work must be additive:
- new layers inside a scene;
- new beats appended after a scene's reading hold;
- new micro-interactions;
- new sections between scenes.

If an idea needs an existing animation changed, write it up as a proposal with a before and after. Do not implement it.

Technical rules for anything you add:
- Build every scene inside the existing `useScene` hook (`src/lib/motion.ts`), which handles `gsap.context` and `gsap.matchMedia`.
- Desktop choreography applies at ≥ 1024 px. Below that, give it its own mobile art direction.
- Under `prefers-reduced-motion`, show each scene in its final, readable state.
- Animate only `transform`, `opacity` and `clip-path`. Do not add a new animation library without a stated reason.
- Do not call `ScrollTrigger.refresh()` per scene; the site already runs one debounced global refresh.
- Budgets after your work: Lighthouse mobile performance ≥ 90, accessibility 100, CLS < 0.05, no horizontal overflow at 390, 768, 1440 and 1920 px.

## 2. Real photographs of the cakes and the owners

Use real Mer-Nel's photographs of the cakes, the red box, the shop and the founders, Merle Mendoza Balicao and Nelson Balicao. **Use only images that Mer-Nel's or the photographer has given written permission to use, or images we commission or shoot ourselves.** Do not take images from Facebook, Google, delivery apps or press articles without that permission. Do not generate AI images of the founders or present AI images as real cakes.

Your tasks:
1. Write a short, polite permission request to Mer-Nel's. Cover:
   - what the concept is;
   - that it is independent and labelled as unofficial;
   - which images are needed;
   - credit lines;
   - that we will take images down on request.
2. Write a shot list for a commissioned shoot covering the asset IDs in `docs/asset-manifest.md`:
   - hero-box-cake
   - cake-full
   - macro-frosting
   - macro-icing-flower
   - makiling-landscape
   - founders-portrait
   - cake-celebration

   For each shot, give the angle, lens, light, background, aspect ratio, focal point and minimum resolution.
3. For the Makiling landscape, find openly licensed options (Wikimedia Commons: CC0, CC BY or CC BY-SA). Give the exact file URL, author and licence for each.
4. Explain how a licensed file goes in. Add it to `public/` and set its entry in `src/content/assets.ts` to `authorized`, with the source, licence and credit filled in. The `<Photo>` component then replaces the "PHOTOGRAPH REQUIRED" slot.

## 3. Awwwards-level visuals and motion to add

Research recent Awwwards Site of the Day and Developer Award winners in food, confectionery and heritage brands. For each, give the site name, its URL and the specific technique worth learning from. Do not copy layouts or assets.

Then propose about 10 additions ranked by impact against effort. For each one, give:
- the scene it belongs to;
- what the viewer sees;
- the trigger and its duration;
- how it connects to the three motifs;
- a GSAP code sketch;
- the mobile version and the reduced-motion version.

Directions to explore:
- Cursor-aware icing-flower bloom on product cards (desktop only)
- Page transitions that pass through the red-box aperture
- Variable-font weight responding to scroll velocity on the display type
- A frosting "pour" made with SVG displacement or WebGL, used once, at the cake portrait's peak
- Grain and paper texture layers that match the box material
- Sound design as an opt-in toggle (muted by default, CC0 or licensed)
- A preloader that becomes the first frame of the opening, not a spinner

## 4. Founders story: more animation and visuals

Scene 4 and /our-story currently have the following:
- a sticky portrait with an aperture reveal;
- a drawn timeline spine;
- icing-flower markers that bloom per fact;
- a red-box marker that grows into the collection.

Keep all of that and add on top of it. For example:
- Year numerals that count or flip as each fact arrives (1996 → today)
- A "three cakes a day" beat: three box outlines that multiply into a field of boxes as the scroll reaches the present
- Archival-style layered photographs (only authorized ones), with depth parallax between layers
- Handwritten annotation that draws itself (SVG stroke) beside the founders' quotes, used sparingly
- A closing beat where the timeline spine becomes the Makiling ridgeline

**Use only facts that can be cited.** Our facts so far:
- founded in January 1996 in Los Baños by Merle Mendoza Balicao and Nelson Balicao;
- they started with a goal of three cake orders a day;
- the chocolate cake is a known pasalubong.

For any new fact, give its source. Mark anything you cannot verify as "unverified".

## 5. Los Baños culture and traditions in the visual story

Research Los Baños and Laguna culture we could weave into the story. Candidate topics to verify:
- the hot springs that gave the town its name;
- Mount Makiling and the legend of Maria Makiling;
- UP Los Baños and IRRI;
- the Bañamos Festival;
- the Laguna pasalubong culture, such as buko pie alongside chocolate cake;
- local fiestas and family celebrations.

For each topic:
- give your sources;
- say whether it is safe to use as fact;
- suggest a respectful visual treatment, such as a motif, a texture, a colour, or a transition between scenes.

Avoid stereotypes and tourist-brochure clichés. Treat the culture as context for the cake's story, not decoration. Do not imply Mer-Nel's endorses anything.

## 6. Font pairings for a cake house app

The current pairing is Fraunces for display and Manrope for text. Propose three or four alternative pairings that fit a heritage Filipino cake house with an editorial, premium feel. For each pairing, give:
- the display and text faces, plus a numeral or utility face if needed;
- the licence (Google Fonts or other free, or paid with price);
- variable-font support;
- how the faces handle ₱ and Filipino diacritics (ñ in Los Baños);
- readability on small mobile screens;
- a sample type scale (display, heading, body, caption, and price);
- why the pairing suits the red-box, chocolate and Makiling palette.

Recommend one pairing and say whether it beats the current pairing.

## 7. Non-negotiables

- Every page keeps the label "Independent redesign concept by G. Studio. Not the official Mer-Nel's website."
- No fabricated facts, quotes, testimonials, awards, screenshots or test results.
- No unlicensed images, fonts or audio.
- Orders stay labelled as demonstrations.

## 8. What to send back

1. The permission-request message and the shot list.
2. The licensed Makiling options, with URL, author and licence.
3. The ranked list of motion additions, with code sketches.
4. The founders-scene additions.
5. The Los Baños culture research, with sources and visual treatments.
6. The font pairings and your recommendation.
7. A short list of open questions for G. Studio.
