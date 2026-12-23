// Writes src/config/resolved-assets.json: every cover crop as explicit source and destination pixels.
// Normalised source: x, y, width. Height is derived from the destination aspect, so nothing is ever stretched.
import {execFileSync} from "node:child_process";
import {writeFileSync} from "node:fs";
const A = "public/assets/";
const size = (f) => execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", A + f]).toString().trim().split(",").map(Number);
const C = (n) => `covers/Cover-${n}`;
const full = [0, 0, 1080, 1920];
// shot: [asset, layout, [[srcX, srcY, srcW], [dstX, dstY, dstW, dstH]]...]
const L = {
  A05_NEWSLETTER: [C("Ang-Saligan.jpg"), "full-bleed detail", [[0.6, 0, 0.3164], full]],
  A06_INFOGRAPHIC: ["editorial/infographic-approved.png", "whole page", [[0.028, 0.044, 0.942], [40, 190, 1000, 1293]]],
  A07_FLOWCHART: ["editorial/flowchart-approved.png", "whole page", [[0, 0, 1], [0, 160, 1080, 1441]]],
  A08_GABAY_PUBLIC: [C("Project-GABAY.jpg"), "title over hero", [[0.03, 0.2, 0.43], [0, 0, 1080, 960]], [[0.505, 0.14, 0.45], [0, 960, 1080, 960]]],
  A09_BANTAY_PUBLIC: [C("Project-BANTAY.jpg"), "hero over title", [[0.44, 0, 0.56], [0, 0, 1080, 1085]], [[0.03, 0.32, 0.41], [0, 1085, 1080, 835]]],
  A10_GABAY_NAV: [C("Project-GABAY.jpg"), "phone detail", [[0.762, 0.235, 0.205], full]],
  A12_GABAY_SERVICE: [C("Project-GABAY.jpg"), "charter detail", [[0.515, 0.08, 0.27], full]],
  A13_BANTAY_SERVICE: [C("Project-BANTAY.jpg"), "gavel detail", [[0.5, 0, 0.3164], full]],
  A15_ATELIER: [C("AtelierBook.jpg"), "title over hero", [[0.02, 0.165, 0.37], [0, 0, 1080, 800]], [[0.405, 0, 0.5424], [0, 800, 1080, 1120]]],
  A16_MEMBER_CIRCLE: [C("MemberCircle.jpg"), "positioned window", [[0.03, 0, 0.6], [0, 330, 1080, 1012]]],
  A18_JUKEBOX: [C("Jukebox.jpg"), "full-bleed detail", [[0.64, 0, 0.3164], full]],
  A19_KP_HERO: [C("KP-Quest.png"), "hero over title", [[0.43, 0, 0.55], [0, 0, 1080, 1104]], [[0, 0.21, 0.4], [0, 1104, 1080, 816]]],
  A20_VILLA_SOLARA: [C("Villa-Solara-StayDirect.png"), "title over hero", [[0.03, 0.155, 0.44], [0, 0, 1080, 960]], [[0.5, 0.13, 0.48], [0, 960, 1080, 960]]],
  A21_PULO_HERO: [C("Pulo-Sereno.png"), "title over hero", [[0.034, 0.17, 0.44], [0, 0, 1080, 960]], [[0.42, 0.147, 0.48], [0, 960, 1080, 960]]],
  A23_BUILDQUOTE_01: [C("BuildQuote.png"), "title over hero", [[0.03, 0, 0.4], [0, 0, 1080, 860]], [[0.42, 0, 0.573], [0, 860, 1080, 1060]]],
  A26_GABAY_ANSWER: [C("Project-GABAY.jpg"), "phone question detail", [[0.775, 0.37, 0.18], full]],
  A27_BANTAY_ANSWER: [C("Project-BANTAY.jpg"), "title over hero", [[0.03, 0.21, 0.42], [0, 0, 1080, 900]], [[0.44, 0.08, 0.56], [0, 900, 1080, 1020]]],
  A28_SALIGAN_ANSWER: [C("Ang-Saligan.jpg"), "title over hero", [[0.03, 0.27, 0.48], [0, 0, 1080, 760]], [[0.56, 0, 0.42], [0, 760, 1080, 1160]]],
  A29_BUILDQUOTE_02: [C("BuildQuote.png"), "hero over title", [[0.46, 0, 0.5148], [0, 0, 1080, 1180]], [[0.03, 0.28, 0.4], [0, 1180, 1080, 740]]],
  A30_BATCHCRAFT_HERO: [C("BatchCraft.jpg"), "title over hero", [[0.02, 0.16, 0.43], [0, 0, 1080, 840]], [[0.4375, 0, 0.5625], [0, 840, 1080, 1080]]],
  A31_LAUNDRY_HERO: [C("LaundryLane.jpg"), "title over hero", [[0.03, 0.1, 0.4], [0, 0, 1080, 920]], [[0.4576, 0, 0.5424], [0, 920, 1080, 1000]]],
  A37_MERNELS_HERO: [C("Mer-Nels.jpg"), "title over hero", [[0.02, 0.2, 0.46], [0, 0, 1080, 960]], [[0.485, 0.06, 0.5], [0, 960, 1080, 960]]],
};
const out = {};
for (const [id, [asset, layout, ...panels]] of Object.entries(L)) {
  const [w, h] = size(asset);
  out[id] = {
    asset, layout, sourceWidth: w, sourceHeight: h,
    panels: panels.map(([[x, y, sw], [dx, dy, dw, dh]]) => {
      const width = sw * w, height = (width * dh) / dw;
      const sy = Math.min(y * h, h - height);
      if (sy < -0.75 || x * w + width > w + 0.75) throw new Error(`${id}: crop leaves the source image (y ${sy}, height ${height} of ${h})`);
      return {
        sourceRect: {x: +(x * w).toFixed(2), y: +Math.max(0, sy).toFixed(2), width: +width.toFixed(2), height: +height.toFixed(2)},
        destinationRect: {x: dx, y: dy, width: dw, height: dh},
        upscale: +(dw / width).toFixed(3),
      };
    }),
  };
}
writeFileSync("src/config/resolved-assets.json", JSON.stringify(out, null, 1) + "\n");
console.log(`${Object.keys(out).length} crops; largest upscale ${Math.max(...Object.values(out).flatMap((o) => o.panels.map((p) => p.upscale)))}`);
