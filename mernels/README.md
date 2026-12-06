# Mer-Nel's — independent redesign concept (G. Studio)

An independent portfolio concept for Mer-Nel's Cake House of Los Baños, Laguna. **It is not the official Mer-Nel's website** and is not affiliated with or endorsed by the business. Every ordering surface carries this disclosure. Orders and inquiries are demonstrations: they are stored in a demo database, never charged, and never sent to Mer-Nel's.

> **Status: not finished, not deployed.** The code, motion system, ordering and dashboard work and are tested. All 7 critical photographs are missing because no authorized photography was available, so every photo position shows a labelled frame naming the missing asset. See [`docs/blockers.md`](docs/blockers.md).

## What is here

| Area | Where |
|---|---|
| Editorial homepage, 8 connected scenes (GSAP + ScrollTrigger) | `src/app/page.tsx`, `src/components/home/*` |
| Founders feature | `/our-story` → `src/app/our-story/page.tsx` |
| Shop: search, occasion and type filters, product pages, configurator with labelled greeting preview | `/shop`, `/shop/[id]`, `src/components/Configurator.tsx` |
| Cart, branch, pickup date and time with server-side availability, server pricing | `/cart`, `/api/quote`, `/api/availability`, `/api/orders` |
| Order and inquiry references, tracking | `/track?ref=DEMO-…`, `/inquiry` |
| Owner dashboard: orders and status, products and sizes, branches, capacity and closed dates, inquiry inbox, reports | `/admin` (demo passcode `mernels-demo` unless `ADMIN_PASSCODE` is set) |
| Asset manifest (single source of truth) | `src/content/assets.ts` → `docs/asset-manifest.md` |
| Fact register (only these facts appear in copy) | `src/content/facts.ts` → `docs/fact-register.md` |
| Concept disclosure, photo status and register, on the site | `/about-this-concept` |

## Stack

Next.js 16 App Router, TypeScript, Tailwind CSS 4, GSAP 3 with ScrollTrigger, PostgreSQL.

**Database.** Both modes run the same SQL (`src/lib/db.ts`):

- `DATABASE_URL` set → **Neon serverless Postgres**: shared and persistent. Use this for any deployment.
- `DATABASE_URL` unset → **PGlite**, a real PostgreSQL engine in WASM, stored in `./.data/pglite` on a developer machine. On Vercel without `DATABASE_URL` it falls back to in-memory storage that resets with each instance. `/about-this-concept` and the dashboard say which mode is running.

The schema is created and seeded automatically on first query. Seed products, sizes and prices are labelled demonstration values. Branch towns come from the delivery-listing URLs cited in the brief, and street addresses are deliberately omitted.

No localStorage is used for business data. Only the shopping cart lives in the browser until checkout, and the server re-prices it on every quote and order.

## Run it

```bash
cd mernels
npm install
npm run dev              # http://localhost:3000
# production
npm run build && npm start
```

Environment variables (all optional locally):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon connection string. Required for a meaningful deployment. |
| `ADMIN_PASSCODE` | Dashboard passcode. When unset, the demo passcode is shown on the sign-in screen. |
| `ADMIN_SECRET` | HMAC key for the dashboard session cookie. |

## Verify

```bash
npm run typecheck && npm run lint
npm run e2e        # 31 functional checks in Chromium against a running server
npm run capture    # scroll checkpoints at 390×844, 768×1024, 1440×900, 1920×1080
REDUCED=1 npm run capture
npm run docs       # regenerate the manifest and fact register
```

The scripts use the `playwright` package. In this build environment it was loaded from `PW_PATH=/opt/node-tools/node_modules/playwright`.

Results from the build session are in [`docs/test-report.md`](docs/test-report.md), with evidence in `docs/evidence/`.

## Adding authorized photography

See the end of [`docs/asset-manifest.md`](docs/asset-manifest.md). Once a manifest entry is `authorized` with a local file, the `<Photo>` component renders it through `next/image` with its real dimensions and focal point, and the labelled slot disappears. No layout code changes.

## Further documents

- [`docs/blockers.md`](docs/blockers.md): what blocks completion and deployment, and the permissions needed
- [`docs/motion-score.md`](docs/motion-score.md): implemented scene-by-scene motion, with the calibrated values
- [`docs/test-report.md`](docs/test-report.md): browser, functional and Lighthouse results
- [`docs/film-storyboard.md`](docs/film-storyboard.md): promotional film storyboard (not rendered)
- [`docs/case-study-draft.md`](docs/case-study-draft.md): case study and marketplace copy drafts (held until photography exists)
