# Mer-Nel’s Cake House — design direction

> **As-built values (7 Dec 2026) supersede the working hexes below:** heritage `#c4161c`, heritage-deep `#8c0f14`, chocolate `#2b1810`, chocolate-soft `#4a2e22`, cream `#faf5ee`, cream-deep `#efe6d8`, foil `#d9b23a`, icing pink `#e995aa`, icing blue `#9bc6d9`, Makiling `#6f7f54`. Fonts are self-hosted: Newsreader, Manrope, DM Mono. Measured contrast: cream on chocolate 15.6:1, cream on heritage red 5.57:1.

## Brand idea

**A hometown signature, carried home.** Lead with the chocolate cake and its red box; let the founders’ story and Los Baños give that product meaning. The visual register should feel warm, editorial and assured—not like a generic luxury template.

## Type system

- **Display:** Newsreader, a high-contrast editorial serif for H1–H3, story moments and selected price/name treatments. Use regular/medium weights, tight leading, and short line lengths.
- **Interface/body:** Manrope for navigation, labels, product details, forms and longer reading. Keep body copy around 16–18px with comfortable leading and a readable line length.
- **Hierarchy:** one dominant statement per viewport; section titles below it; quiet uppercase eyebrows for context; small, clearly subordinate source notes. Avoid using all-caps for long content.
- **Fallbacks:** Georgia for display; system sans for body. The site should remain legible if remote font loading fails.

## Palette

| Role | Token | Hex | Use |
|---|---|---:|---|
| Signature box red | `heritage` | `#C81016` (working digital match; tune to approved brand asset) | Primary brand surfaces and calls to action |
| Deep red | `heritage-deep` | `#741923` (working) | Hover/pressed states, deep red panels |
| Chocolate | `choc` | `#351E18` | Body text, dark panels and grounding |
| Warm white | `cream` | `#FFF8F1` (working) | Main clean background for rich product photography |
| Soft cream | `cream-deep` | `#E9DFD1` | Cards, contrast panels and input fields |
| Packaging yellow | `foil` | `#F2C925` (working) | Tiny accents sampled from the packaging, not body text |
| Makiling green | `makiling` | `#71805C` | Secondary place/heritage cue, used sparingly |

The actual wordmark, packaging and storefront photos now take precedence over the earlier muted-ruby palette proposal. Treat these UI tokens as working matches until checked against the original brand assets. Use box red, chocolate and warm white as the core; let the cakes provide their own icing colors. Avoid large gradients, glossy effects, and multiple competing accent colors.

## Motion direction

- Preserve and fully choreograph the complete eight-act signature experience in `EXPERIENCE_ARCHITECTURE.md`; do not flatten or reduce the requested motion effects. The box opening, cake-detail exploration, place match cut, founder timeline, collection shared-element transitions and configurator are all intentional brand moments.
- Improve sequencing and technical execution rather than removing effects: specify focal point, scroll-progress segments, transitions, layer depth, timing, mobile choreography and reduced-motion alternative for every scene.
- Let the founder timeline draw as the story progresses; reveal historical entries with dignified, calm easing—not playful bounce. Use image wipes and counter-motion where they connect cake to place.
- Keep the direct Shop/Order route reachable and never make customers wait through a cinematic scene to order. Do not force scroll hijacking or add a second smooth-scroll engine.
- Preserve a complete reduced-motion alternative and content availability without animation. Optimize image sizes, timeline cleanup and transforms/opacity where suitable; test on real mid-range phones instead of deleting signature effects to fix jank.

## Content and accuracy

- Attribute historical facts in the story and keep conflicting accounts distinct.
- Describe the 2011 catering, delivery and events-venue details as historical reporting—not current business claims.
- The chocolate/red-box cue comes from the supplied brief and should be confirmed with the bakery before public launch.
- The user confirmed the supplied cake photos/menu sizes are from Mer-Nel’s Facebook page and instructed that they be used; the supplied cake set is now in the catalog. The red box, archive photos and Mount Makiling landscape are also wired into motion scenes. Confirm archive-photo labels/permissions and current product availability before public launch. See `ASSET_MANIFEST.md` and `MOTION_IMPLEMENTATION.md`.

## Revision / QA checklist

1. Preserve routes, order flow, responsive modes, focus states and reduced-motion behavior while revising visual layers.
2. Change design tokens centrally before adding one-off colors or font rules.
3. Compare the static frame and the animated transition; motion should enhance a composition that already works.
4. Test 390px mobile, 768px tablet and desktop; verify headings don’t orphan words and controls remain touch-sized.
5. Test keyboard navigation, screen-reader labels, high contrast and `prefers-reduced-motion`.
6. Verify all factual claims and real product prices/availability with the business before launch.
7. Run `npm run build` and check the production output after the authorized media is restored.

## References

- World Baking Day — Awwwards Site of the Day, 7.48/10: https://www.awwwards.com/sites/world-baking-day
- Panike — Awwwards Site of the Day, 7.26/10: https://www.awwwards.com/sites/panike
- Awwwards Typography collection: https://www.awwwards.com/websites/winner_category_typography/
- Awwwards bakery inspiration: https://www.awwwards.com/inspiration_search/bakery/
