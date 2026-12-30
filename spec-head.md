# G. Studio Unfold: Production Spec

Generated from `assets.mjs` and `shots.mjs`, the same files the build runs, so every number here is the number that renders.

**Sources:** the Technical Decomposition (coordinates and locks) and the Unfold Commercial Brief v2 (cards, copy, art direction). The brief is not in this folder; its copy is already in the build. Where they differ, the decomposition wins on numbers and the brief wins on words.

## Master prompt for Claude Code

```text
You are building the G. Studio Unfold campaign from this folder. UNFOLD-PRODUCTION-SPEC.md, assets.mjs and shots.mjs are locked.
1. npm run setup          (Playwright, Chromium, sharp; FFmpeg must be installed)
2. node capture.mjs       (24 live states; every line must say ok)
3. node record.mjs        (final/launch-02.mp4)
4. node build.mjs         (2x masters, 1080 finals, contact sheets, preflight)
5. Open proof/contact-*.png and proof/preflight.md. Report every FAIL and FLAG. Do not hide or reword them.
Never invent a card, line of copy, colour or coordinate. Never submit a form on a live suite. Never publish.
Type is Georgia, or the bundled Gelasio when Georgia is not installed. Both are approved. Use one computer for the whole set.
```

## Conflicts inside the decomposition, and the ruling used

| # | Conflict | Ruling |
|---|---|---|
| 1 | Micro type is locked at 22–24px on the master (11–12px delivered), but preflight must flag anything under 14px | Kept at 24px. Preflight reports it as WARN. Setting `MONO = 28` in `build.mjs` clears it |
| 2 | “Three taps to open your letter” and “One. Two. Three.” but the live seal opens on one press | Replaced with “Break the seal to open your letter.” and “Break the seal.” |
| 3 | Vermilion verbs on dark or red covers fall under 3:1 | Vermilion where it reaches 3:1, otherwise italic in paper |
| 4 | Contrast must pass 4.5:1, but vermilion on paper or obsidian cannot | 4.5:1 for body and micro type. 3:1 for headlines, which are 48px or larger when delivered |
| 5 | Launch 02 is 4:5 inside a square carousel | Kept at 1080×1350 with all action in the centre square, so a square crop is safe |
| 6 | The base URL is the hub. The gestures live on seven separate suite sites | Capture uses each suite’s own link, taken from the hub |
| 7 | Demo guest is Ninang Cora, 3 seats, but the hub links Piedra with Tita Cora, 2 seats | Capture passes Ninang Cora and 3 seats to Piedra |
| 8 | Carousel B was on HOLD until the host view is verified | Verified. In Habí's preview mode Cora replies for 2 of her 3 seats and the Host Desk shows “Ninang Cora / Coming, 2 seats”. Preview replies are never sent |
| 9 | The brief says Amalfi is “press and hold”. The live button opens on one press and reads “Roll the film” | C-02 shows the real button. Pairing 04 now reads “Turn the dial. Roll the film.”, the brief’s own Amalfi line |
| 10 | Pairing 02 should fill the frame with doors, but a 420px dial makes the cover 1748px wide | The 420px radius is kept. The doors bleed top, right and bottom; obsidian fills the left 414px |
| 11 | D-04 asks for an original sketch or process photograph | None supplied, so the card is set in type only. If Bons sends one, it goes in X 84-2076, Y 420-1400. Never generate one |
| 12 | The brief says Launch 02 already exists. The finished teaser found in the repo is an “Opening soon” film, not the product demo | `record.mjs` films the real opening, details and reply. The brief also asks for the gallery: see the handoff |

Where the decomposition gives a rule but no number (for example, poster crop positions), the value comes from measured points in the cover masters and is fixed in the coordinate block.

## Tokens (`html/tokens.css`)

```css
:root{--obsidian:#080707;--charcoal:#141210;--paper:#F1EDE5;--vermilion:#DB2E29}
.canvas{position:relative;overflow:hidden;color:var(--paper)}  .canvas>*{position:absolute}
.grain{inset:0;opacity:.025}            /* designed surfaces only: it sits under every photo and screen */
.headline{font:400 112px/1.08 Georgia,serif;letter-spacing:-.02em}   /* size set per asset, 96-140 */
.headline i{font-style:italic;color:var(--em,var(--vermilion))}
.body{font:400 48px/1.35 Georgia,serif}
.mono{font:400 24px/1.2 'IBM Plex Mono',monospace;letter-spacing:.04em}
```

## Measured anchors (source pixels in `covers/`)

| Cover | Size | Anchor |
|---|---|---|
| Habí | 1817×2272 | knot 908, 1134 |
| Escolta | 1752×2336 | dial centre 877, 1169, radius 421 |
| Amalfi | 2336×1752 | canopy centre 1735, 695, radius 468 |
| Hamog | 2336×1752 | Taal island 1160, 950 |
| Hardin | 1752×2336 | garland X 876 |
| Intramuros | 1752×2336 | door seam X 885 |
| Piedra | 1752×2336 | seal centre 875, 1551, radius 146 |

The 40% thread pull is exact: the live page computes `pull = drag / 200 × 0.9`, so 89 css px gives 0.40.
