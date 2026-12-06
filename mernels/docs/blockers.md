# Blockers and required permissions

Recorded at the end of the build session on 2026-12-06. Under the directive's own rules, the website is **not finished** and has **not been deployed**.

## 1. Critical photography: no authorized images (blocks completion and deployment)

All 7 critical assets in `docs/asset-manifest.md` are missing:

| Asset | Needed for |
|---|---|
| `hero-box-cake` | First paint on every viewport, closing scene |
| `cake-full` | Cake portrait, configurator, product pages |
| `macro-frosting` | Portrait macro layer (may be cropped from `cake-full` at ≥3000 px) |
| `macro-icing-flower` | Portrait macro layer; reference for tracing the icing-flower motif |
| `makiling-landscape` | Los Baños scene; reference for tracing the ridgeline |
| `founders-portrait` | Founders chapter, /our-story |
| `cake-celebration` | Collection, configurator greeting surface |

Why they are missing:

- Mer-Nel's product, packaging and founder photographs (official Facebook page, delivery listings, press) are owned by Mer-Nel's or by the publishers. No permission was on file, so none were downloaded or used.
- This session's network allowed only package registries. Facebook, foodpanda, the press sites and Wikimedia Commons all failed to resolve, so no open-licence Los Baños landscape could be found or checked.

What each slot shows today: a hatched frame reading "PHOTOGRAPH REQUIRED", with the asset ID, aspect ratio, rights status and subject. It is a build-state marker, not a design element.

**To unblock:**

1. Get written permission from Mer-Nel's to use specific photographs (or commission a shoot). The minimum set is the 7 critical assets above.
2. For `makiling-landscape`, either license a CC BY/BY-SA/CC0 photograph from Wikimedia Commons (open `commons.wikimedia.org` and `upload.wikimedia.org` in the environment's network settings) or include it in the commission.
3. Add each file as described in the manifest, then repeat the capture and refinement pass. Focal points, the cake-to-ridgeline alignment and the aperture proportions can only be tuned on the real images.

## 2. Authentic wordmark

The header sets "Mer-Nel's" in Fraunces. The brief asks for the authentic wordmark, which needs the logo file and permission.

## 3. Fact verification

The seven history sources (Philippine Star 2011, HICAPS, BusinessMirror 2021, BusinessNews 2017, Asia Leaders Awards, two Rising Tigers articles) could not be opened from the build environment. Every fact used comes from the brief and is marked `brief` in `docs/fact-register.md`. A person needs to re-read the sources and fill in "Verified by / date" before launch.

## 4. Design benchmark references

The directive asks for the seven benchmark sites (Maison Cacao, Simply Chocolate, Adami, Press Butter Sand, Van Stapele, Whittaker's, Auro) to be inspected. They were **not reachable** from this environment, so the build relied on the principles written into the brief (aperture reveal, controlled scale from whole product to macro, one-product identity, editorial asymmetry). No layouts or assets were copied, and no claim is made that the sites were studied during this session.

## 5. Deployment

Deployment was not authorized, and the directive forbids deploying while critical photography is missing. To deploy later:

1. Create a Neon database and set `DATABASE_URL` (without it, a serverless deployment stores demo data in memory only).
2. Set `ADMIN_PASSCODE` and `ADMIN_SECRET`.
3. In Vercel, import the repository with **Root Directory = `mernels`**.
4. Keep `robots: noindex` (already set) while it is a concept.
5. Re-run Lighthouse on the deployed URL and report those lab numbers separately from any field data.

## 6. Portfolio boards, film and marketplace listings

The directive says not to make presentation material for an unfinished website. The five 4K boards and the film were **not produced**, because any board made now would show photograph slots instead of the product. A storyboard and copy drafts are ready (`docs/film-storyboard.md`, `docs/case-study-draft.md`) for when photography is in place.

## Pending approvals checklist

- [ ] Photography permission from Mer-Nel's (or commission), per asset
- [ ] Logo/wordmark permission
- [ ] Open-licence or commissioned Makiling landscape
- [ ] Fact re-verification sign-off
- [ ] Owner sign-off on product names, sizes and prices (currently demo placeholders)
- [ ] Branch addresses (currently "pending verification")
- [ ] Authorization to deploy, and to which Vercel scope
