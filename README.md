# Mer-Nel’s Cake House — G. Studio redesign concept

**Independent redesign concept. This is not the official Mer-Nel’s website and is not affiliated with or endorsed by Mer-Nel’s Cake House.** No production deployment has been made.

## Current status

| Area | Status |
|---|---|
| Site routes | Home, story, shop, product, order, tracking, inquiry and owner dashboard are implemented in the workspace. |
| Cake catalog | 21 cake photo/name listings are wired from the user-supplied Mer-Nel’s Facebook references. Eight size/price combinations across six product groups are entered from the supplied menu reference. Other pictured products are inquiry-only until size/price details are available. See `docs/ASSET_MANIFEST.md`. |
| Hero motion | A transparent red-box clip (AI-generated, user-supplied) is scrubbed by scroll on desktop, plays once on phones, and holds the open box under reduced motion. A canvas frame sequence is the fallback. See `docs/MOTION_IMPLEMENTATION.md`. Two MOTION_SPEC items are not built: the add-to-order toast (3.5) and the foldable branch/FAQ panel (3.7). |
| Product photos | Product photos from the supplied Facebook references are in `src/assets/products/`. User-provided stop-motion and high-resolution box/cake frames remain in `src/assets/unboxing/`. |
| Location and founder photos | The supplied Mt. Makiling photo, the aerial title plate (framed, never a background, its baked-in tagline flagged as unverified) and the Makiling elevation map are in the Los Baños chapter, plus three archive photos with neutral captions. Rights and captions need confirmation. |
| Ordering | Browser-only prototype using localStorage. Availability is not live; orders do not leave this browser, nothing is charged, and nothing is sent to Mer-Nel’s. Dashboard has no authentication. |
| Technology | Vite 7 + React 19 + Tailwind v4 + GSAP/ScrollTrigger. `npm run build` makes a single static `dist/index.html` (17 MB); `npm run build:split` makes a hosting build; no PostgreSQL/Neon backend is configured. |
| Production deployment | Not deployed to Vercel; no deployment was requested or authorized. |
| Verification | `npm ci`, `npx tsc --noEmit` and `npm run build` pass. Lighthouse 13.7.0 (lab): accessibility 100 and SEO 100; performance 26 to 37 for the single file, 61 to 96 for the split build. Real Safari/iOS and screen readers not tested. See `docs/G_STUDIO_RUN_REPORT.md`. |

## Run it

```sh
npm ci
npm run dev       # local development
npm run build     # creates dist/index.html (single file)
npm run build:split  # hosting build in dist-split/
```

Routes use hashes (`/#/our-story`, `/#/shop`, `/#/order`, `/#/track`, `/#/inquiry`, `/#/dashboard`) so the static file can be hosted from any path or opened from disk.

## Catalog data boundary

The supplied menu reference shows these current size/price entries: Full Yema Roll ₱650; Half Yema Roll ₱440; Heart Classic 4 inch ₱410; Heart Classic 6 inch ₱490; Heart Choco Delight 8 inch ₱760; Round Choco with Yema 8 inch ₱780; Round Choco Classic 8 inch ₱630; Rectangle Choco Classic 9 × 13 inch ₱1,100. The user says the source photos and size/price references are from Mer-Nel’s Facebook page. The site displays the supplied data and leaves unlisted sizes/prices as inquiry-only rather than making them up.

The “21-Cakes-4K” Google Drive folder’s 11 split ZIP parts have not been downloaded. Those 11 parts are archive chunks, not 11 cakes selected; this is separate from the current 21 Facebook-photo catalog entries.

## Architecture notes

- `src/assets/images.ts`: photo manifest and product photo map.
- `src/assets/products/`: supplied cake photos/menu-derived crops.
- `src/assets/reel/`: transparent red-box WebM, still frames and the canvas fallback frames.
- `src/lib/motion.ts`: GSAP/ScrollTrigger and desktop/mobile/reduced-motion mode selection.
- `src/lib/store.ts`: catalog and demo data layer; all order/cart records persist only in browser localStorage.
- `src/sections/CakeStage.tsx`, `BoxReel.tsx`: pinned desktop scrub, phone play-once and the reduced-motion still.
- `src/sections/*.tsx`, `src/pages/*.tsx`: site sections, catalog and demo workflows.
- `docs/`: asset manifest, fact-check notes, visual direction and experience architecture.

## Still needed before a real launch

1. Confirm the current menu prices, stock/availability, branches and pickup schedules with the business.
2. Connect an authenticated backend and real order-management workflow; the current order/cart/dashboard remain demonstrations.
3. Confirm the AI-generated box clip and the AI-assisted cake renders are acceptable to Mer-Nel's.
4. Obtain approval for any use of the Mer-Nel’s name/mark, founder photos and historical copy before public release.
5. Apply the phone LCP fix (preload the closed-box image, delay the WebM) and build the two missing spec items if wanted.
6. Get explicit authorization before any Vercel production deployment.
