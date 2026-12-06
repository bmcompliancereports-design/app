/**
 * Asset manifest. Every photograph the experience depends on is declared here.
 *
 * An asset renders as a real image ONLY when:
 *   1. rights === "authorized" (written permission or a verified open licence), and
 *   2. `file` points to a local file under /public/assets.
 *
 * Anything else renders as a labelled "asset slot" that names the missing
 * photograph. Slots are a build-state marker, not a design element, and the
 * site must not be deployed publicly while any `critical` asset is unresolved.
 */

export type RightsStatus =
  | "authorized" // permission on file or verified licence; safe to deploy
  | "pending" // source identified, permission requested, not granted
  | "unsourced"; // no candidate photograph located yet

export type Asset = {
  id: string;
  subject: string;
  /** What the photograph must show for the planned sequence to work. */
  requirement: string;
  aspect: [number, number];
  /** CSS object-position focal point, e.g. "58% 42%". */
  focal: string;
  critical: boolean;
  usedIn: string[];
  rights: RightsStatus;
  /** Where a candidate was identified. Never hotlinked. */
  candidateSource?: string;
  /** Local path under /public once authorized, e.g. "/assets/hero-box.avif". */
  file?: string;
  width?: number;
  height?: number;
  alt: string;
  credit?: string;
  crops?: Record<string, string>;
};

export const assets: Asset[] = [
  {
    id: "hero-box-cake",
    subject: "Signature heart-shaped chocolate cake beside its closed red Mer-Nel's box",
    requirement:
      "Cake and red box in one frame or two matched frames, cake fully visible, even light, no props. Used for first paint.",
    aspect: [4, 5],
    focal: "50% 55%",
    critical: true,
    usedIn: ["Opening", "Shop hero", "Closing"],
    rights: "unsourced",
    candidateSource: "https://www.facebook.com/362579441721/ (official page, permission required)",
    alt: "A heart-shaped Mer-Nel's chocolate cake next to its red box",
    crops: { mobile: "50% 40%", desktop: "50% 55%" },
  },
  {
    id: "box-closed",
    subject: "Closed red Mer-Nel's cake box, straight-on, edges visible",
    requirement:
      "Packaging proportions readable. Used to calibrate the aperture's proportions, and as a separate layer if hero-box-cake cannot show box and cake together.",
    aspect: [4, 5],
    focal: "50% 50%",
    critical: false,
    usedIn: ["Aperture proportion reference", "Optional opening layer"],
    rights: "unsourced",
    candidateSource: "Commission on site, or official page with permission",
    alt: "The closed red Mer-Nel's cake box",
  },
  {
    id: "cake-full",
    subject: "Heart-shaped chocolate cake, top-down or 30° overhead, whole cake in frame",
    requirement: "1:1, cake centred, at least 3000 px so the macro crop holds at 1.35× scale.",
    aspect: [1, 1],
    focal: "50% 50%",
    critical: true,
    usedIn: ["Cake portrait", "Configurator", "Product pages"],
    rights: "unsourced",
    candidateSource: "https://www.foodpanda.ph/restaurant/o9rk/mernels-imall-canlubang (listing image, permission required)",
    alt: "A whole heart-shaped Mer-Nel's chocolate cake seen from above",
  },
  {
    id: "macro-frosting",
    subject: "Macro of chocolate frosting texture on the same cake",
    requirement: "Real frosting surface. May be a crop of cake-full if resolution allows.",
    aspect: [4, 5],
    focal: "40% 50%",
    critical: true,
    usedIn: ["Cake portrait macro layer"],
    rights: "unsourced",
    alt: "Close view of chocolate frosting on a Mer-Nel's cake",
  },
  {
    id: "macro-icing-flower",
    subject: "Macro of a piped icing flower (pink or blue) on a decorated cake",
    requirement: "Shows the real piped flower that the icing-flower contour motif is traced from.",
    aspect: [4, 5],
    focal: "50% 50%",
    critical: true,
    usedIn: ["Cake portrait macro layer", "Icing-flower motif reference"],
    rights: "unsourced",
    alt: "A piped icing flower on a Mer-Nel's decorated cake",
  },
  {
    id: "makiling-landscape",
    subject: "Mount Makiling ridgeline as seen from Los Baños",
    requirement:
      "Wide landscape, ridgeline in upper third, sky above for text. Open licence (CC BY/BY-SA/CC0) acceptable with credit.",
    aspect: [16, 9],
    focal: "50% 35%",
    critical: true,
    usedIn: ["Los Baños", "Footer"],
    rights: "unsourced",
    candidateSource: "https://commons.wikimedia.org/wiki/Category:Mount_Makiling (not reachable from build environment)",
    alt: "Mount Makiling seen from Los Baños, Laguna",
  },
  {
    id: "losbanos-street",
    subject: "A Los Baños street scene (Lopez Avenue or Batong Malake)",
    requirement: "Documentary daylight street photo for the place annotations.",
    aspect: [3, 2],
    focal: "50% 50%",
    critical: false,
    usedIn: ["Los Baños"],
    rights: "unsourced",
    alt: "A street in Los Baños, Laguna",
  },
  {
    id: "founders-portrait",
    subject: "Approved portrait of Merle Mendoza Balicao and Nelson Balicao",
    requirement: "3:4 portrait supplied or approved by the family. No crops from news photos without permission.",
    aspect: [3, 4],
    focal: "50% 35%",
    critical: true,
    usedIn: ["Founders", "/our-story"],
    rights: "unsourced",
    candidateSource: "Request from Mer-Nel's; press photos belong to their publishers",
    alt: "Merle Mendoza Balicao and Nelson Balicao",
  },
  {
    id: "branch-storefront",
    subject: "A Mer-Nel's branch storefront with signage",
    requirement: "Shows the counter or facade for the pickup chapter.",
    aspect: [3, 2],
    focal: "50% 50%",
    critical: false,
    usedIn: ["Pickup", "/our-story"],
    rights: "unsourced",
    alt: "A Mer-Nel's branch storefront",
  },
  {
    id: "cake-celebration",
    subject: "Decorated celebration cake (birthday or graduation) with piped greeting",
    requirement: "Real greeting lettering visible, so the greeting preview sits on a matching surface.",
    aspect: [1, 1],
    focal: "50% 50%",
    critical: true,
    usedIn: ["Collection", "Configurator"],
    rights: "unsourced",
    alt: "A decorated Mer-Nel's celebration cake with a piped greeting",
  },
  {
    id: "cake-round",
    subject: "Round chocolate cake",
    requirement: "Same lighting as cake-full for the collection sequence.",
    aspect: [1, 1],
    focal: "50% 50%",
    critical: false,
    usedIn: ["Collection", "Shop"],
    rights: "unsourced",
    alt: "A round Mer-Nel's chocolate cake",
  },
];

export const assetById = (id: string) => assets.find((a) => a.id === id);

export const isRenderable = (a: Asset | undefined): a is Asset & { file: string; width: number; height: number } =>
  !!a && a.rights === "authorized" && !!a.file && !!a.width && !!a.height;

export const unresolvedCritical = () => assets.filter((a) => a.critical && !isRenderable(a));
