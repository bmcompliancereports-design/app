# Revision notes

## Implemented

- Switched the display/body system to Newsreader + Manrope and tuned headline tracking, line height, eyebrow styling and paragraph measure.
- Rebalanced the palette around warm box red, dark chocolate and cream; added foil as a restrained micro-accent.
- Updated the home hero to foreground the chocolate signature and red-box cue supplied in the brief.
- Reframed the founders section as a tribute to the couple and their Los Baños story. Added historical community-facing work from the 2011 Philstar profile, explicitly labeled as historical.
- Added a short sourced “Beyond the cake” panel on the full story page.
- Calmed the founder-timeline marker easing and removed a duplicate mobile hero tween while preserving the existing desktop/mobile/static choreography and reduced-motion path.
- Added a design-direction guide, fact-check note and explicit missing-media manifest.

## Verification

- `npx tsc --noEmit`: passes.
- `npm run build`: currently blocked because the five local photo files referenced by `src/assets/images.ts` were not included in the attached text bundle. No substitute photos were invented. Restore the authorized media listed in `ASSET_MANIFEST.md`, then build and visually QA the final site.
- The Vercel project list could not be accessed by the connected account during this revision. No deployment was made.

## G. Studio run, 7 Dec 2026

Full rebuild of the look and motion. Details, measured results, deviations and open questions: `G_STUDIO_RUN_REPORT.md`. Build verified from a clean install; nothing deployed.
