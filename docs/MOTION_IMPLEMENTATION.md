# Motion implementation status (as built, 7 Dec 2026)

Awwwards references were benchmarks only; no source was copied. Tokens come from `MOTION_SPEC.md`: 180 / 320 / 650 / 900 / 750 ms; settle / editorial / panel / tactile easings; 45 / 90 ms staggers. GSAP animates transform, opacity and clip-path only (code search, not an automated audit). The mode comes from `useMode()` in `src/lib/motion.ts`: desktop (900 px and up), mobile, or static (prefers-reduced-motion).

## Scenes

| Scene | Implementation | Desktop / phone / reduced motion |
|---|---|---|
| Loader | Box outline draws, curtain lifts. `markLoaderDone()` fires `mn:loader-done` so the hero entrance waits for it | Once per session; skipped under reduced motion |
| Hero entrance | Masked headline lines, red half clips in, stamp | Waits for the loader; plain fades in reduced motion |
| Red box to macro (`CakeStage`, `BoxReel`) | Transparent VP9 WebM scrubbed 0 to 4.90 s: closed box, open box, red flood to chocolate, dolly (scale 2.4), aperture circle to the macro photo, legend lines, hotspots | Desktop: pinned 340%, scrub 0.6. Phone: plays once and holds (Pattern B). Reduced motion: open box still. No VP9 or `?reel=frames`: canvas frame sequence (not the spec's animated WebP) |
| Los Baños chapter (`Place`) | Makiling circular aperture, drawn ridgeline stroke, framed aerial plate, elevation-map field notes | Scrub on desktop only; static on phone and reduced motion |
| Founders timeline | Spine draw, row reveals, archive photo cross-fade | Cross-fade only on desktop |
| Collection (`Collection`) | Index list with sticky stage; clip-path image swap; hover and focus sync | Single column below 768 px |
| Collection to product | Shared-element view transition (`cake-{id}`) | Plain navigation if unsupported or reduced |
| Menu | Off-canvas dialog: focus trap, Esc, focus return, scroll lock | Fades in reduced motion |
| Order bag | Single-digit slot roll on change | Instant in reduced motion |
| Closing | Box clip plays once, cream panel | Held open frame in reduced motion |
| Checkout (`/order`) | No pinned scene; immediate controls | Same in all modes |

## Verified in real Chrome

Loader; hero entrance; every stage of the hero scrub; Makiling aperture and ridgeline draw (dashoffset 1230, 375, 0 measured); plate and map reveals; collection sync; a mid-flight view-transition frame; menu behaviours; bag counts; closing box plays once (4.9 s); reduced-motion hero; `?reel=frames` fallback. See `G_STUDIO_RUN_REPORT.md`.

## Not built

- MOTION_SPEC 3.5 toast pill (an inline "Added." status is used). `toast-in` in `src/index.css` is unused.
- MOTION_SPEC 3.7 foldable branch / FAQ panel (grid-template-rows).

## Not tested

Real Safari and iOS (view transitions, frame fallback), screen readers, real-device frame rates.
