# Copy/paste prompt for another AI tool — Mer-Nel’s Cake House redesign

> I am continuing an existing website project, not starting from a blank template. Inspect the supplied project folder and all its docs/assets before editing. **Implement the website changes in code and build the deliverable; do not reply with advice only.** Work in the existing React/Vite/TypeScript/GSAP project unless there is a compelling technical reason not to. Preserve the existing routes and useful functionality.

## Project goal

Create a visually elevated, editorial Mer-Nel’s Cake House experience rooted in its red cake box, signature cakes, people and Los Baños. It should feel cinematic, warm, distinctive and polished—not like a generic bakery template or a plain functional catalog. The site must also keep product discovery and ordering clear and accessible.

The user is unhappy that prior previews did not make the intended motion and visual improvement obvious, and a live preview URL opened a sandbox error page. **Show an actual rendered result**, not just code or claims that animation exists. Prefer opening the built, self-contained `dist/index.html` in the workspace/file viewer; do not rely on a broken external preview URL. No account creation should be needed to view the build.

## Hard constraints

- Preserve and elevate the planned cinematic motion. **Do not flatten it, remove signature effects, or replace everything with generic fade-ins** just to make implementation easier.
- Do not deploy, publish, connect to production, or make a Vercel deployment unless the user explicitly asks. The current project is a concept/demo; do not claim it is the official site.
- Do not fabricate product names, sizes, prices, ingredients, branch details, stock, awards, customer quotes, dates, or business services.
- The user confirms that the supplied cake photos and menu sizes/prices came from Mer-Nel’s Facebook page and are legitimate, and instructs that they be used. **Do not dismiss them as fake or placeholders.** If you notice a questionable mapping or an unclear source image, flag it for later correction without blocking the build; the user can edit mistakes.
- Do not generate AI cake/product photos to replace real Mer-Nel’s photos. Use the supplied cake photos and correct product-image mapping. If a decorative asset is genuinely missing, prefer a restrained non-photoreal graphic/texture; ask before replacing authentic brand/product assets.
- Keep the reduced-motion experience complete; keep checkout/order actions usable without making people wait through a cinematic scene.
- The order/cart/admin functions currently run in browser `localStorage`. Do not imply that real orders are sent, payment is taken, stock is live, or the dashboard is secure.
- No account is needed to preview or review a local built HTML file. Do not send the user to a sandbox URL that displays an error.

## Awwwards inspiration — adapt the craft, don’t clone

References supplied in the project:
- World Baking Day: https://www.awwwards.com/sites/world-baking-day
- Panike: https://www.awwwards.com/sites/panike

Use World Baking Day for cake-first celebratory storytelling, emotional product focus and disciplined visual composition. Use Panike as a benchmark for bakery-commerce scroll reveals and product-detail transitions. These are **design references, not code/assets to copy**. Do not copy their identity, exact layouts or text. Art-direct everything around Mer-Nel’s own photos, red box, chocolate/cream palette and Los Baños story.

## Critical correction about “11 cakes”

The “11” in the Google Drive “21-Cakes-4K” folder means **11 split ZIP parts**, not 11 selected cakes. No set of 11 products was chosen from that archive. The archive was not downloaded/reviewed. Do not repeat the mistaken claim that 11 cakes were selected. The current catalog comes from the supplied Facebook product/menu references, which are separate from that Drive archive.

## Current catalog facts to retain and improve

The project’s `src/lib/store.ts` currently has 21 cake listings with supplied product photos:

Yema Roll; Heart Classic; Heart Choco Delight; Round Choco with Yema; Round Choco Classic; Rectangle Choco Classic; Blitz Torte; Choco Caramel; Black Forest; Choco Strawberry Cream; Lavender Ube; Strawberry Gateau; Choco Rhum Balls; Mocha Mucho; Yema Creme; Mango Yema; Strawberry Yema; Ube Yema; Pandan Yema; Mocha Yema; Vanilla Yema.

The supplied menu visibly lists these size/price combinations; retain the spelling, sizes and amounts unless a clearer supplied source image shows a correction:

- Full roll with Yema Filling — ₱650
- Half roll with Yema Filling — ₱440
- Small Heart Classic, 4 inch — ₱410
- Medium Heart Classic, 6 inch — ₱490
- Heart Choco Delight, 8 inch — ₱760
- Round Choco with Yema, 8 inch — ₱780
- Round Choco Classic, 8 inch — ₱630
- Rectangle Choco Classic, 9 × 13 inch — ₱1,100

Inspect the original supplied files as well as crops—especially `/home/user/uploads/IMG_6449.jpeg` through `IMG_6456.jpeg` in this workspace, or `uploads/IMG_6449.jpeg` through `IMG_6456.jpeg` in the attached handoff package; also inspect `clean-crops/`, `review-crops/`, and `src/assets/products/`—to see if more sizes/prices are actually visible. Use OCR or zoom/crop the originals if useful. Add every clearly supported size/photo/name to the catalog. If the source does not show an option clearly, keep it inquiry-only rather than inventing a value. The 21 cake photos should be visible and paired with the right item; correct obvious mismatches, bad crops, poster graphics, stretched images, and low-quality reuse without discarding authentic source photography.

A previous demo catalog had four made-up product names/prices and poor photo mappings (e.g. walnut loaf vs round caramel image, pastel celebration cake vs lavender-ube photo). That was wrong. The current code replaces it, but **visually inspect the latest state** and do not reintroduce those names/data or demo-price badges on product listings.

## Motion/interaction scope — implement and visually verify all scenes

Read `docs/EXPERIENCE_ARCHITECTURE.md`, `docs/MOTION_IMPLEMENTATION.md`, and `docs/FINAL_SITE_BRIEF.md`. The required journey is:

1. **Package → cake:** Full-screen red-box opening, deliberate hold/anticipation, opening aperture, cake reveal, scale/camera progression into a real cake macro, annotation/detail hold, then a clear handoff. Keep the user-provided cut-out video and the existing supplied stop-motion/cake frames; synchronize/fade between them coherently rather than stacking redundant images. Keep the Shop/Order path reachable immediately.
2. **Cake → Los Baños:** Match the product focal point into a real place shot. The supplied Mount Makiling image is `src/assets/places/mount-makiling.webp` (from `IMG_6481.webp`) and should be used. Draw the Makiling ridge over the image and use controlled scale/parallax/clip-path handoff. Do not use `IMG_6487.jpeg` as a responsive background because text is baked into it.
3. **Founder/archive chapter:** Animate the timeline spine, markers and copy with dignified easing; reveal the supplied archive images as the visitor moves through the story. Assets are in `src/assets/archive/`. Captions must remain neutral unless identities/dates are confirmed; do not infer who is in a photo. Use controlled image scale/counter-motion and keep the story readable without motion.
4. **Cake collection:** Editorial, varied image compositions—not a wall of generic cards. Use directional masks, image drift/scale and restrained counter-motion. Keep every product name, photo and inquiry/order status legible.
5. **Collection/shop → product detail:** Implement a genuine shared-image/product transition, not just a regular route change or a claim that one exists. Respect `prefers-reduced-motion` and gracefully fall back when the browser lacks the View Transition API. Test both collection and shop paths and the return path.
6. **Configurator:** Product image swaps, size/occasion selection, greeting preview and total must respond immediately and consistently. Animate only the product/media change and selected state; keep real photo visible. Label the greeting visual as illustrative. Do not offer unpriced/unconfirmed products in the purchasable selector.
7. **Pickup/order:** Keep checkout fast and practical. No pinned scenes, forced scrolling, blocking loaders or long transitions here. Preserve visible demo disclosure.
8. **Closing:** Echo the opening red package/cake motif with a considered image reveal and clear CTA; use the supplied high-resolution box asset where composition allows.

Maintain distinct desktop, mobile and reduced-motion choreography. Test scrolling in both directions, route changes, keyboard, touch, and `prefers-reduced-motion`. Remove/clean up GSAP ScrollTriggers and listeners correctly. Optimize media/timelines to fix jank; **do not delete the motion to solve performance**.

Current code already contains much of the motion, but prior previews were not properly shown/visually verified. Check that each effect is actually visible and correctly timed; source code alone is not proof that the experience looks right. The user says the last site looked worse and did not feel elevated. Do a deliberate visual polish pass: hierarchy, typography scale, whitespace, image crops, color balance, pacing, and responsive composition. Do not simply add more animation on top of a weak composition.

## Video asset

The user supplied `https://savedly.net/f/jyfpt9yj`, a 10-second MOV. The original download is `assets/reference/user-video.mov`; its transparent animated WebP is `src/assets/video/mernels-box-unboxing-alpha.webp` (~8.1 MB). It was cut out against alpha and is integrated in the hero. Preserve it, inspect edge matte/red spill, and optimize if possible without losing alpha, smoothness or the box/cake. `scripts_remove_video_background.py` reproduces the cut-out. Use a static fallback for reduced-motion. Avoid sending the user back to the Savedly page as the preview.

## Main files to inspect

- `src/sections/CakeStage.tsx` — pinned/sticky/static hero choreography and video handoff.
- `src/sections/Place.tsx` — Makiling scene and match cut.
- `src/sections/Founders.tsx` — timeline and archive reveal.
- `src/sections/Collection.tsx` — editorial collection and route entry.
- `src/pages/Shop.tsx`, `src/pages/Product.tsx`, `src/lib/routeMotion.ts` — shop/detail shared-image transition.
- `src/sections/Configurator.tsx`, `src/sections/Closing.tsx` — configurator and final brand echo.
- `src/lib/store.ts`, `src/assets/images.ts` — product facts and image map.
- `docs/MOTION_IMPLEMENTATION.md` — current motion inventory; update it if implementation changes.

## QA and handoff requirements

1. Inspect before editing; keep the existing app/routes unless a genuine issue requires a change.
2. Implement code, not only a mockup or written plan.
3. Make `npm ci`, `npm run build`, and `npx tsc --noEmit` pass. Fix errors rather than reporting them as done.
4. Visually QA the actual built site at desktop and phone widths. If screenshot/browser tools are available, provide real screenshots and check hero, collection, product detail, founder chapter and mobile. If external live-preview URLs are unusable, open the built self-contained `dist/index.html` in the workspace file viewer.
5. The current static single-file build is ~16 MB due to inlined images/video. Optimize the initial experience and media download while preserving a working offline/self-contained preview if possible. Do not trade away the requested motion or cake image quality without explaining the trade-off.
6. Give the user: the built file opened in the viewer, a concise list of what changed, which motions were visibly verified, any remaining factual/caption questions, and an explicit statement that nothing was deployed.

## Current boundaries / remaining factual checks

- Real online ordering, live inventory, real branch availability, secure admin and backend are not implemented. This is a browser-local demo only.
- The archive photo captions/subjects/dates and wordmark production suitability need confirmation before public launch.
- The Drive 21-Cake 4K ZIP archive is separate and unreviewed. Do not claim its products have been selected.
- Do not deploy to Vercel or publish without explicit user authorization.
