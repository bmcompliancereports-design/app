# Mer-Nel's asset and catalog manifest (as built, 7 Dec 2026)

## Rules applied

- The cake photos and menu sizes/prices are the ones you supplied from Mer-Nel's Facebook page and confirmed for use.
- No AI cake photos replace real photos. The 21 transparent renders are AI-assisted reconstructions from those references, labelled "Concept render" in the UI (`CAKE_RENDER_NOTE` in `src/assets/cakes.ts`). The original reference photo is kept on each product page.
- "11" in "21-Cakes-4K" is the number of ZIP parts, not a count of cakes.

## Catalog (`src/lib/store.ts`, 21 products)

Yema Roll; Heart Classic; Heart Choco Delight; Round Choco with Yema; Round Choco Classic; Rectangle Choco Classic; Blitz Torte; Choco Caramel; Black Forest; Choco Strawberry Cream; Lavender Ube; Strawberry Gateau; Choco Rhum Balls; Mocha Mucho; Yema Creme; Mango Yema; Strawberry Yema; Ube Yema; Pandan Yema; Mocha Yema; Vanilla Yema.

Menu-confirmed sizes and prices (6 products, 8 options): Full roll with Yema Filling P650; Half roll P440; Small Heart Classic 4 in P410; Medium Heart Classic 6 in P490; Heart Choco Delight 8 in P760; Round Choco with Yema 8 in P780; Round Choco Classic 8 in P630; Rectangle Choco Classic 9 x 13 in P1,100. The other 15 products show "Price upon inquiry". Confirm current prices with Mer-Nel's.

## Files in the build

| Path | Use |
|---|---|
| `src/assets/cakes/*.webp` | 21 transparent concept renders, two sizes each (`-sm` and full) |
| `src/assets/products/*.jpg` | Original Facebook reference photos and menu crops |
| `src/assets/reel/` | `mernels-red-box-transparent.webm` (VP9 alpha, about 2.2 MB, AI-generated clip), `box-closed.webp`, `box-open.webp`, 60 frames for the canvas fallback |
| `src/assets/unboxing/` | Supplied stop-motion frames and high-resolution box views; `hi-macro.jpg` is the real photograph the hero scrub opens onto |
| `src/assets/places/` | `mount-makiling.webp` (IMG_6481), `makiling-forest-reserve-elevation-map.webp` (IMG_6483), `los-banos-home-of-mernels.jpg` (IMG_6487, framed plate only; its text is baked in) |
| `src/assets/archive/` | Three archive photos (IMG_6465, 6466, 6468); captions neutral, subjects and dates unconfirmed |
| `src/assets/images/` | Four cake and hero photos carried over from the original handoff |
| Fonts | Self-hosted through `@fontsource` (Newsreader variable, Manrope variable, DM Mono 400 and 500), latin and latin-ext |

Removed in this run: the 8 MB animated WebP from the earlier build (unused) and a stand-in landscape JPG (unused).

## Not shipped in the build (kept in the project for reference)

`assets/reference/` (original MOV and place images), `clean-crops/`, `review-crops/`, `scripts_remove_video_background.py`.

## Rights and confirmation still needed

AI-assisted renders; IMG_6487 and the tagline in it; the Makiling photo; the UPLB / Makiling Center elevation map (attribution shown as printed on the map, permission unconfirmed); the archive photos and their captions; the wordmark crop; provenance of the box clip.
