# Asset manifest

Generated from `src/content/assets.ts`. An asset renders only when `rights` is `authorized` and a local `file` with real dimensions is set. Nothing is hotlinked.

| ID | Critical | Rights | Aspect | Focal | Used in | Subject and requirement | Candidate source | Local file | Alt text |
|---|---|---|---|---|---|---|---|---|---|
| `hero-box-cake` | **Yes** | unsourced | 4:5 | 50% 55% | Opening, Shop hero, Closing | Signature heart-shaped chocolate cake beside its closed red Mer-Nel's box. Cake and red box in one frame or two matched frames, cake fully visible, even light, no props. Used for first paint. | https://www.facebook.com/362579441721/ (official page, permission required) | — | A heart-shaped Mer-Nel's chocolate cake next to its red box |
| `box-closed` | No | unsourced | 4:5 | 50% 50% | Aperture proportion reference, Optional opening layer | Closed red Mer-Nel's cake box, straight-on, edges visible. Packaging proportions readable. Used to calibrate the aperture's proportions, and as a separate layer if hero-box-cake cannot show box and cake together. | Commission on site, or official page with permission | — | The closed red Mer-Nel's cake box |
| `cake-full` | **Yes** | unsourced | 1:1 | 50% 50% | Cake portrait, Configurator, Product pages | Heart-shaped chocolate cake, top-down or 30° overhead, whole cake in frame. 1:1, cake centred, at least 3000 px so the macro crop holds at 1.35× scale. | https://www.foodpanda.ph/restaurant/o9rk/mernels-imall-canlubang (listing image, permission required) | — | A whole heart-shaped Mer-Nel's chocolate cake seen from above |
| `macro-frosting` | **Yes** | unsourced | 4:5 | 40% 50% | Cake portrait macro layer | Macro of chocolate frosting texture on the same cake. Real frosting surface. May be a crop of cake-full if resolution allows. | None located | — | Close view of chocolate frosting on a Mer-Nel's cake |
| `macro-icing-flower` | **Yes** | unsourced | 4:5 | 50% 50% | Cake portrait macro layer, Icing-flower motif reference | Macro of a piped icing flower (pink or blue) on a decorated cake. Shows the real piped flower that the icing-flower contour motif is traced from. | None located | — | A piped icing flower on a Mer-Nel's decorated cake |
| `makiling-landscape` | **Yes** | unsourced | 16:9 | 50% 35% | Los Baños, Footer | Mount Makiling ridgeline as seen from Los Baños. Wide landscape, ridgeline in upper third, sky above for text. Open licence (CC BY/BY-SA/CC0) acceptable with credit. | https://commons.wikimedia.org/wiki/Category:Mount_Makiling (not reachable from build environment) | — | Mount Makiling seen from Los Baños, Laguna |
| `losbanos-street` | No | unsourced | 3:2 | 50% 50% | Los Baños | A Los Baños street scene (Lopez Avenue or Batong Malake). Documentary daylight street photo for the place annotations. | None located | — | A street in Los Baños, Laguna |
| `founders-portrait` | **Yes** | unsourced | 3:4 | 50% 35% | Founders, /our-story | Approved portrait of Merle Mendoza Balicao and Nelson Balicao. 3:4 portrait supplied or approved by the family. No crops from news photos without permission. | Request from Mer-Nel's; press photos belong to their publishers | — | Merle Mendoza Balicao and Nelson Balicao |
| `branch-storefront` | No | unsourced | 3:2 | 50% 50% | Pickup, /our-story | A Mer-Nel's branch storefront with signage. Shows the counter or facade for the pickup chapter. | None located | — | A Mer-Nel's branch storefront |
| `cake-celebration` | **Yes** | unsourced | 1:1 | 50% 50% | Collection, Configurator | Decorated celebration cake (birthday or graduation) with piped greeting. Real greeting lettering visible, so the greeting preview sits on a matching surface. | None located | — | A decorated Mer-Nel's celebration cake with a piped greeting |
| `cake-round` | No | unsourced | 1:1 | 50% 50% | Collection, Shop | Round chocolate cake. Same lighting as cake-full for the collection sequence. | None located | — | A round Mer-Nel's chocolate cake |

Unresolved critical assets: **7 of 7**.

## Not in the manifest yet

- **Authentic Mer-Nel's wordmark** (vector). The header sets the name in Fraunces as a stand-in. Replace it with the approved logo file once permission is granted.

## How to add an authorized photograph

1. Put the file in `public/assets/` (AVIF, WebP or JPEG, at least 2400 px on the long edge; 3000 px for `cake-full`).
2. In `src/content/assets.ts`, set `rights: "authorized"`, `file`, `width`, `height`, and `credit` where a licence requires one.
3. Record the permission (who granted it, date, scope) in `docs/permissions.md`.
4. Run `npm run build` and the capture script, and check focal points at all four viewports.
