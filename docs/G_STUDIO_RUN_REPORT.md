# G. Studio run report — Mer-Nel's Cake House concept

Run date: 7 Dec 2026. Independent concept redesign by G. Studio. **Not the official Mer-Nel's website. Nothing was deployed, published or connected to production.** No Vercel project or deployment was created or touched.

Scope of this report: what was built, what was actually measured, what was only looked at, what is not built, and what still needs a human answer. Nothing here is an official Awwwards score.

## 1. What changed (summary)

- Rebuilt the look: heritage red / chocolate / cream, Newsreader + Manrope + DM Mono, all self-hosted (the earlier Google Fonts links failed offline and were removed).
- New signature moment on the home page: a transparent red-box clip is scrubbed by scroll (closed box, open box, dolly into the cake, aperture to the real macro photograph, legend and hotspots). Phones play it once and hold; reduced motion holds the open box as a still.
- Collection rebuilt as an index list beside a sticky stage, with a shared-element view transition into the product page.
- Los Baños chapter added from the three supplied images: Mt. Makiling photo behind a circular aperture with a drawn ridgeline, the aerial title plate shown framed (never as a background), and the Makiling Forest Reserve elevation map as a field-notes panel.
- Branded loader (once per session, skipped under reduced motion), off-canvas menu dialog (focus trap, Esc, focus return, scroll lock), order-bag slot-roll counter.
- Honest labelling: every cake image is marked as a concept render, the original Facebook reference is kept on product pages, and the footer discloses the AI-assisted renders and the AI-generated box clip.
- Copy fix found during QA: "2026 is the 30th year" was off by one (January 1996 + 30 years = January 2026). It now reads "2026 marks thirty years since…" everywhere.
- Accessibility fixes found by Lighthouse: three low-contrast labels, one grey price note, and a missing favicon (console 404).
- `npm run build:split` added (hashed assets in `dist-split/`, for real hosting). `npm run build` is unchanged and still produces the single `dist/index.html`.
- Existing routes and demo behaviour kept: home, story, shop, product, order, track, inquiry, dashboard. Order, cart and dashboard remain browser-localStorage demos.

## 2. Workflow phases

| Phase | What was done | Evidence |
|---|---|---|
| Inputs | Read the handoff prompt, the G. Studio protocol, both motion specs and the existing docs and fact register | `docs/` |
| Direction | Cake-first, one red box that opens, restrained editorial type | `docs/DESIGN_DIRECTION.md` (palette values updated to as-built) |
| Asset manifest | 21 cake renders, original Facebook photos, reel clip, three Los Baños images, archive photos | `docs/ASSET_MANIFEST.md` |
| Design system | Tokens in `src/index.css` (@theme), motion tokens from MOTION_SPEC | Board 5 |
| Build | React 19, Vite 7, TypeScript, Tailwind v4, GSAP/ScrollTrigger | clean-install rebuild, see section 4 |
| Motion | Hero scrub, loader, apertures, view transition, menu | section 3 |
| Responsive | Desktop pinned scene, phone/tablet sticky or play-once, reduced-motion static | screenshot sets `d1440`, `t768`, `m390` |
| Real-browser QA | Real Chrome via Playwright: interaction tests, console, overflow, Lighthouse | section 4 |
| Creative jury | Self-scored against the rubric | section 5 |
| Portfolio package | Five 2x boards (HTML/CSS, real captures), silent screen-capture teaser | `portfolio/` |

## 3. Motion

Spec tokens used: 180 / 320 / 650 / 900 / 750 ms, the settle / editorial / panel / tactile easings, 45 / 90 ms staggers. GSAP animates transform, opacity and clip-path only (a search of every GSAP call found no layout properties; this was a code search, not an automated layout-thrash audit).

**Seen working in real Chrome (screenshots or measured values):**

- Loader draw and curtain; hero entrance (masked headline lines)
- Hero scrub: closed box, open box, red-to-chocolate flood, dolly, aperture to macro, legend lines, hotspots
- Makiling aperture reveal; ridgeline stroke drawing while scrolling (measured stroke-dashoffset 1230 px, then 375 px, then 0 px)
- Plate and elevation-map reveals
- Collection hover sync with the stage
- Collection to product view transition (a mid-flight frame was captured; both ends carry the matching `view-transition-name`)
- Menu dialog: focus trap, Esc, focus return, real mouse-wheel scroll lock
- Order-bag slot-roll counter (exact counts checked)
- Closing box plays once and holds (video time 4.9 s)
- Archive photo cross-fade in the founders timeline (desktop only)
- Reduced motion: no loader, hero headline visible immediately, open box held as a still, page height modest (no pinned scene)
- `?reel=frames` canvas fallback in Chrome

**Not built (from your MOTION_SPEC):**

- 3.5 add-to-order toast pill. The product page shows an inline "Added." status message instead. The press compression and bag slot-roll are present. An unused `toast-in` keyframe is still in `src/index.css`.
- 3.7 foldable branch / FAQ panel (grid-template-rows). Not implemented.

**Deviations from RED_BOX_MOTION_SPEC:** the Safari / no-VP9 fallback is a canvas frame sequence, not an animated WebP. The fallback was only exercised in Chrome. It has not run in real Safari.

## 4. Measured QA (final build)

| Check | Result |
|---|---|
| `npm ci`, `npx tsc --noEmit`, `npm run build` | pass; output byte-identical to the delivered file (sha256 is in BUILD_SHA256.txt, delivered next to the files) |
| Delivered file | `dist/index.html`, 17.2 MB (about 12.7 MB gzip) |
| Interaction suites | 24 of 24 and 11 of 11 pass; zero page or console errors |
| Horizontal overflow | none at 320, 390, 768, 1024, 1440, 1920 (earlier also 375, 430, 820) |
| Lighthouse 13.7.0 accessibility | 100 on the home page, desktop and phone. All 8 routes audited at both sizes. Shop scored 97 before a contrast fix; re-checked at 100 on phone only |
| Lighthouse SEO | 100 |
| Lighthouse CLS | 0 on every run |

**Lighthouse performance (lab runs over local http with simulated throttling; 3 runs per cell, so treat as ranges):**

| Build | Desktop | Phone |
|---|---|---|
| Single file `dist/index.html` (17 MB) | 33 to 37 (FCP about 13.7 s) | 26 (FCP about 85 s) |
| Split assets `dist-split/` | 94 to 96 (FCP 0.3 s, LCP 1.3 to 1.5 s) | 61 to 70 (LCP about 7.7 s) |

Reading: the delivered single file is slow to open because the browser must read 17 MB before first paint. That is the price of a file you can open by double-click. For a real host use `npm run build:split`. On phones the LCP is the closed-box image, which is discovered late and competes with the 2.2 MB WebM. Next step: preload the closed-box image and delay the WebM until after first paint. I did not change this late, to avoid disturbing the verified hero.

These Lighthouse runs were taken on the build just before a final CSS-source pin that removed about 1 KB of unused CSS (the build had been scanning old build output and docs for class names). Ten pages were pixel-compared in real Chrome: nine identical, and the tenth (phone Shop) differs even between two runs of the old build, so that difference is test noise.

Lighthouse "best practices" returned no category score on the single-file build (it lists only missing source maps); it scored 100 on the split build.

**Not measured:** real Safari or iOS (including the view transition and the frame fallback), real-device performance, screen readers (VoiceOver, NVDA), WebPageTest. The overflow and interaction checks ran in desktop Chrome with phone and tablet viewport emulation.

## 5. Creative jury (self-scored, internal)

Scored by the same model that built the site, so read it as a checklist, not an outside verdict. Rubric from the G. Studio protocol.

| Criterion | Weight | Score | Why not higher |
|---|---|---|---|
| Visual / art direction | 25% | 84 | Strong, consistent system. The cake imagery depends on AI-assisted renders, and the founders and archive photos are modest quality |
| Motion | 20% | 86 | The hero scrub is the strongest thing here. The box clip is AI-generated, the spec's toast and foldable panel are missing, and Safari is untested |
| Usability | 20% | 82 | Clear navigation and a working demo order flow. 15 of 21 cakes are "price upon inquiry", and orders are demo only |
| Originality | 15% | 80 | The red-box-to-macro match cut and the Makiling aperture are distinctive. The founders and configurator sections are polished but conventional |
| Narrative / content | 10% | 78 | Honest copy, limited by facts that are still unconfirmed (section 7) |
| Performance / accessibility | 10% | 55 | Accessibility 100, but the delivered single file scores 26 to 37 on performance |

Weighted total: **about 80 / 100** for the delivered single file (about 82 if hosted from the split build, assuming a performance score near 80). The protocol target was 90 or more. **That target was not reached.** The largest gaps are performance, dependence on AI-assisted imagery, and the missing spec items. This is not an Awwwards score and no claim of an award is made.

## 6. Deviations and limits

- Cake images are AI-assisted reconstructions from Mer-Nel's reference photographs, labelled as concept renders. Originals remain on product pages. No new AI cake photos were generated to replace real ones.
- The red-box opening clip is AI-generated (user-supplied), disclosed in the footer.
- The ridgeline over the Makiling photo is schematic and labelled so.
- IMG_6487 is shown as a framed plate, not a background. Its baked-in tagline ("famous original chocolate cake of Laguna") is flagged on the page as not verified by this site.
- Prices and sizes come from the Facebook menu card you confirmed. Six of 21 cakes have prices (8 size/price options). The other 15 are inquiry-only. Nothing was invented.
- Order, cart, tracking and dashboard are browser localStorage demos. No payment, stock, real orders or secure dashboard.
- The teaser is a silent, unedited Playwright screen capture (about 32 s, 1920x1080, 30 fps) with no sound pass. Mid-reveal frames are visible in the founders pass.
- `src/assets/video/mernels-box-unboxing-alpha.webp` (8 MB, from the earlier build) and an unused stand-in landscape JPG were deleted from the source tree. The 8 MB file was not imported by anything.

## 7. Open questions for you

1. Archive photos: who is in them, what are the captions and dates, and may they be shown publicly? Captions stay neutral until confirmed.
2. Rights and approval for: the AI-assisted renders, IMG_6487, the Makiling photo, and the UPLB / Makiling Center elevation map (attribution is shown as printed on the map; permission is not confirmed).
3. Is the supplied wordmark crop production quality, or should Mer-Nel's supply the official logo?
4. Current prices, availability, branch addresses and hours. Only The Grove Ave., Los Baños is cited as the founding address. iMall Canlubang and Lipa come from foodpanda links that were never fetched.
5. The 25th-anniversary-in-2021 claim is still unchecked (the cited article failed to load earlier).
6. Provenance of the AI-generated box clip, and whether Mer-Nel's accepts it.
7. Do you want the toast (3.5) and foldable branch panel (3.7) built, and the phone LCP fix applied?

## 8. How to run

```sh
npm ci
npm run dev           # local development
npm run build         # single file: dist/index.html (opens by double-click)
npm run build:split   # hosting build: dist-split/ (far faster)
```

Routes are hash-based, so either build works from any path.

**Nothing was deployed.** No deployment will be made without your explicit instruction.
