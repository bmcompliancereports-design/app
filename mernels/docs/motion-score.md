# Motion score as implemented

The brief's values were starting points. These are the values the build uses after browser calibration. Breakpoint split: **desktop motion ≥ 1024 px**; below that, tablet and phone get the mobile art direction. The first calibration used 768 px, and tablet portrait was too narrow for the pinned desktop stage. `prefers-reduced-motion: reduce` turns off pins and scrubbing and shows every scene in its final, readable state.

Engine: GSAP 3.15 + ScrollTrigger. Every scene is built in `gsap.context` + `gsap.matchMedia` (`src/lib/motion.ts`), reverted on unmount and when a breakpoint flips. One debounced `ScrollTrigger.refresh()` runs after fonts and the window load event.

## Acts 1–2 · Opening and cake portrait (one pinned stage) — `ActOne.tsx`

Desktop: pinned at the header line, `end: +=320%`, `scrub: 0.6`. Positions are timeline time (total about 1.25).

| t | Action |
|---|---|
| 0.00–0.10 | Hold. Box-and-cake photograph in the red-box aperture (columns 6–11, top and bottom 6%), corner ticks marking the box face. |
| 0.08–0.26 | Headline exits line by line through masks (`yPercent → −110`, stagger 0.04). Meta and CTAs rise out. |
| 0.10–0.38 | **Aperture opens**: frame insets → 0 (full bleed). The photograph counter-scales 1.1 → 1, so the cake keeps its apparent size. |
| 0.38–0.55 | **Directional wipe**: whole-cake photograph enters from the right (`clip-path inset(0 0 0 100%) → 0`) while the box photograph drifts −8% (counter-motion). Stage colour red → cream underneath. |
| 0.55–0.71 | **Aperture closes onto the portrait**: frame → columns 1–7 (top and bottom 7%). |
| 0.63–0.85 | Progressive focal shift: cake scale 1 → 1.35, `xPercent` −10, origin centre. |
| 0.66–0.92 | Macro apertures rise (`inset(100% 0 0 0) → 0`, inner scale 1.15 → 1): frosting first, icing flower 0.06 later (overlapping action). |
| 0.76–0.96 | Text panel: x 48 → 0, lines unmask. |
| 0.97–1.25 | Reading hold (0.28, above the brief's 0.2 minimum). |

The cake stays on screen for the whole act: there is no gap between the box photograph and the cake.

Mobile and tablet: the opening has no pin. The aperture widens from a 4.5% side inset to the screen edge, the photograph settles 1.12 → 1 and the copy drifts up, all over the hero's own height. The portrait is a 210svh section with a CSS-sticky stage: lines unmask, the cake zooms to 1.3, then the two macros wipe in from opposite sides, followed by a hold.

## Act 3 · Los Baños — `Hometown.tsx`

Desktop: pinned, `end: +=200%`.

| t | Action |
|---|---|
| 0.00–0.30 | The Makiling ridgeline draws (`stroke-dashoffset`) on the cream field while the landscape is already rising beneath it (`inset 48% → 30%`). The first calibration started at 62%, which left a near-empty cream screen, so it was corrected. |
| 0.18 | "Mount Makiling" label appears over the peak. |
| 0.30–0.60 | Landscape opens to full (`inset → 0`), inner scale 1.14 → 1. The line turns cream and drifts −6% (parallax overlay). |
| 0.58–0.83 | Chocolate text panel slides in from the left over the photograph (foreground layer). Lines unmask. |
| 0.76–0.88 | Place annotations (coordinates, south, north, since) stagger in. |
| 0.95–1.20 | Hold. |

A literal match between the cake edge and the ridgeline is **not** claimed. That needs the real photographs, so the handoff uses colour continuity (cream field) and a directional reveal behind the drawn line instead, as directive §08 allows.

Mobile: the same ridge draw and bottom-up landscape reveal, scrubbed over the stage without a pin. The copy unmasks below.

## Act 4 · Founders — `Founders.tsx`

The portrait sits in CSS sticky (columns 1–5), with a scrubbed top-down aperture reveal and a slow counter-scale of 1.12 → 1. The timeline spine draws with scroll (`scaleY`). Each fact's icing-flower marker blooms (scale 0.2 → 1, rotate −60° → 0, `back.out`), with its text rising 12 px. Then the **red-box marker** grows ×3.2 as the collection approaches.

## Act 5 · Collection — `Collection.tsx`

The red curtain opens from a box-sized aperture (`inset(0 47% 92% 47%)`) to full width, which continues the founders' red-box marker. Each product opens through its own aperture (`inset(14% 26%) → 0`) with inner scale 1.2 → 1. The text slides in from the side it faces, with masked lines. On desktop the photograph and text keep drifting in opposite directions through the scroll.

## Act 6 · Configurator — `Ordering.tsx` / `Configurator.tsx`

The section body rises from a slight top inset with a 60 px lift. The product photograph stays visible (sticky on desktop). Changing the cake runs a directional wipe of the new photograph through the same frame (0.7 s) instead of a cut. "Choose this cake" in the collection selects the product and scrolls to the configurator without reloading the page.

## Act 7 · Pickup

A single rule draws left to right, and the three steps follow in overlapping sequence. The storefront photograph opens from a centred box aperture. Availability is live.

## Act 8 · Closing

A sticky stage: the full-bleed box-and-cake photograph **closes back into the box aperture** (desktop: columns 7–11; mobile: upper 70%), reversing the opening. The closing line unmasks, the CTAs rise, and the Makiling line leads into the footer's ridgeline.

## Checked in the browser

Forward scroll, reverse scroll (jump to top after each run), the four required viewports, reduced motion, route changes (the shop, cart and tracking flows in the e2e run), and resize through `matchMedia` revert/rebuild. See `docs/test-report.md`.

Not checked: real-device touch scrolling (only Playwright touch emulation was used), and continuous screen recording. Checkpoint stills were captured instead.
