# Test report

Session date: 2026-12-06. Server: `next build && next start` (production build), PGlite file database, fresh data directory per run. Browser: headless Chromium 1243 via Playwright. All results below were observed in this session. Nothing is projected.

## Functional (scripts/e2e.mjs) — 31 / 31 passed

Raw results: `docs/evidence/e2e/results.json`. Screens: `docs/evidence/e2e/*.webp`.

| Area | Checks |
|---|---|
| Server pricing | Rejects an empty cart; rejects an unknown size; 2 × ₱650 + 2 × ₱50 greeting = ₱1,400; strips markup from greetings |
| Validation | Rejects past pickup dates; rejects an invalid name (field returned to the UI) |
| Catalogue | Lists products; search empty state; occasion filter narrows results (graduation → 1) |
| Configurator | Size, greeting and quantity give ₱2,000 (2 × 950 + 2 × 50); greeting preview labelled "Illustrative preview"; add to cart confirms with a link |
| Checkout | Cart total re-priced by the server; live slot chosen; order saved as `DEMO-XXXXXX`; confirmation states it was not charged; cart cleared |
| Capacity | Fills a pickup window to capacity; the next order is rejected with the slot field flagged; availability reports 0 left |
| Tracking | Unknown reference shows an error; status changes from the dashboard appear on the customer's tracking page |
| Inquiry | Validation error; saved with a `DEMO-INQ-` reference; owner reply visible on tracking |
| Dashboard | Wrong passcode rejected; new order listed; status update saved, the select keeps it, and it persists after reload; a price edit changes server pricing (and is restored); closing a branch blocks availability (and is reopened); reports render |
| Console | No browser errors during the flow (intended 422 validation responses excluded) |

Defects found and fixed during testing:

1. Dashboard status select reverted to the old value after saving. React resets form fields after a server action, so the fields are now keyed to the saved data. The first fix keyed the whole form, which also erased the "Saved" message, so the key was moved to the fields only. A test now covers it.
2. "Los Baños, Los Baños, Laguna" in the branch select.
3. Three test-timing faults in the e2e script itself (alerts checked before async responses arrived, and an intended 422 counted as an error). These were fixes to the test, not the app.

## Browser inspection (scripts/capture.mjs)

13 scroll checkpoints per viewport, plus a reverse jump to the top: `docs/evidence/screens/home-<viewport>-NN.webp`.

| Viewport | Horizontal overflow | Console errors |
|---|---|---|
| 390 × 844 (mobile emulation, touch) | none | 0 |
| 768 × 1024 | none (after fix) | 0 |
| 1440 × 900 | none | 0 |
| 1920 × 1080 | none | 0 |
| Reduced motion, 390 and 1440 | none | 0 |
| Resize 1440 → 390 → 1440 mid-scroll | none; pins removed and restored | 0 |

Visual and motion defects found by inspection and corrected (refinement pass):

1. Custom `.btn` rules were unlayered, so they overrode Tailwind's responsive utilities and the mobile menu button showed on desktop. Moved into `@layer components`.
2. The portrait caption showed through the opening frame before its cue. It now starts hidden.
3. The portrait headline never appeared: a CSS pre-hydration transform combined with GSAP `yPercent`. Fixed by zeroing `y`.
4. The small macro overlapped the portrait headline. Macro sizes and positions were recomposed.
5. The Los Baños scene opened on a near-empty cream screen. The landscape now rises while the ridge draws.
6. At 768 × 1024 the desktop stage was cramped (headline wrapping and clipping) and the page overflowed by 15 px (collection text offset). Desktop choreography moved to ≥ 1024 px, and the collection curtain now clips its overflow.
7. Low-contrast translucent text on the red and cream fields was raised to at least 4.5:1.

Not done: continuous video recording of the scroll, and testing on a physical phone.

## Lighthouse (lab only, simulated throttling) — `docs/evidence/lighthouse/*.report.json`

| Page | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| / mobile | 90 (93 on an earlier run) | 100 | 100 | 60 | 0.8 s | 0 | 390 ms (310 earlier) |
| / desktop | 100 | 100 | 100 | 60 | 0.2 s | 0 | 80 ms |
| /our-story mobile | 96 | 100 | 100 | 60 | 0.8 s | 0 | 220 ms |
| /shop mobile | 99 | 100 | 100 | 60 | 0.8 s | 0 | 110 ms |
| /cart desktop | 100 | 100 | 100 | 60 | 0.7 s | 0.046 | 10 ms |
| /track mobile | 99 | 100 | 100 | 60 | 0.8 s | 0 | 110 ms |

Caveats:

- **These scores are for a page without photographs.** LCP is currently a text block or labelled slot. Once real images are added, LCP and performance must be measured again. The hero image is already marked `priority`, uses `next/image`, and reserves its space.
- Home mobile performance sits at the 90 threshold and varies between runs because of total blocking time (GSAP scene setup plus hydration under 4× CPU throttling). It is the weakest number, so measure it again with photographs before claiming the target.
- SEO is 60 because the concept is deliberately `noindex`.
- These are lab numbers from localhost. No field data exists because nothing is deployed.
- Earlier runs scored lower (home mobile performance 88, accessibility 93). Contrast fixes and a single debounced ScrollTrigger refresh, replacing 14 separate ones, brought them to the values above.
