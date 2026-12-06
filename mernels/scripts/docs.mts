// Regenerates docs/asset-manifest.md and docs/fact-register.md from the source of truth.
// Usage: node --experimental-strip-types scripts/docs.mts
import fs from "node:fs";
import { assets } from "../src/content/assets.ts";
import { facts } from "../src/content/facts.ts";

const a = [
  "# Asset manifest",
  "",
  "Generated from `src/content/assets.ts`. An asset renders only when `rights` is `authorized` and a local `file` with real dimensions is set. Nothing is hotlinked.",
  "",
  "| ID | Critical | Rights | Aspect | Focal | Used in | Subject and requirement | Candidate source | Local file | Alt text |",
  "|---|---|---|---|---|---|---|---|---|---|",
  ...assets.map((x) =>
    `| \`${x.id}\` | ${x.critical ? "**Yes**" : "No"} | ${x.rights} | ${x.aspect.join(":")} | ${x.focal} | ${x.usedIn.join(", ")} | ${x.subject}. ${x.requirement} | ${x.candidateSource ?? "None located"} | ${x.file ?? "—"} | ${x.alt} |`,
  ),
  "",
  `Unresolved critical assets: **${assets.filter((x) => x.critical && x.rights !== "authorized").length} of ${assets.filter((x) => x.critical).length}**.`,
  "",
  "## Not in the manifest yet",
  "",
  "- **Authentic Mer-Nel's wordmark** (vector). The header sets the name in Fraunces as a stand-in. Replace it with the approved logo file once permission is granted.",
  "",
  "## How to add an authorized photograph",
  "",
  "1. Put the file in `public/assets/` (AVIF, WebP or JPEG, at least 2400 px on the long edge; 3000 px for `cake-full`).",
  "2. In `src/content/assets.ts`, set `rights: \"authorized\"`, `file`, `width`, `height`, and `credit` where a licence requires one.",
  "3. Record the permission (who granted it, date, scope) in `docs/permissions.md`.",
  "4. Run `npm run build` and the capture script, and check focal points at all four viewports.",
  "",
].join("\n");
fs.writeFileSync("docs/asset-manifest.md", a);

const f = [
  "# Historical fact register",
  "",
  "Generated from `src/content/facts.ts`. Public copy may only state what is registered here.",
  "",
  "Status key: **brief** = supplied by the G. Studio brief with cited sources; the build environment could not reach the publishers, so a person must re-read each source before launch. **conflict** = sources disagree; copy avoids choosing.",
  "",
  ...facts.flatMap((x) => [
    `## ${x.id}`,
    "",
    `- Statement: ${x.statement}`,
    `- Status: ${x.status}`,
    ...(x.note ? [`- Note: ${x.note}`] : []),
    `- Sources: ${x.sources.map((s) => (s.startsWith("http") ? `<${s}>` : s)).join(", ")}`,
    `- Verified by / date: _pending_`,
    "",
  ]),
  "## Geographic statements used in copy",
  "",
  "- Los Baños lies at the foot of Mount Makiling, on Laguna de Bay. Coordinates shown: 14°10′ N 121°13′ E. These are general geography, so check them against a gazetteer before launch.",
  "",
  "## Not used (deliberately)",
  "",
  "- Founders' specific early employers and roles: sources differ.",
  "- Branch counts, sales figures, awards, quotations, recipes, testimonials: none are stated anywhere on the site.",
  "",
].join("\n");
fs.writeFileSync("docs/fact-register.md", f);
console.log("docs written");
