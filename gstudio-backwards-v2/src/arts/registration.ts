/* One place for the geometry both artworks share. All numbers are source pixels of the supplied images, from a SIFT match of the two images. tools/registration.py checks the result on the rendered film. */
export const NEWS_K = 0.875, NEWS_X = 72 - 27 * NEWS_K, NEWS_Y = 756 - 385 * NEWS_K;      // newspaper → film, State A
export const PHOTO = {x: 72, y: 756, w: 1070 * NEWS_K, h: 541 * NEWS_K};                    // the printed photograph on the film frame
export const REG = {k: 1.2166641, x: 4.501, y: -190.898};                                 // newspaper artwork → announcement artwork: scale and translation only
export const HUB = {x: 405, y: 575};                                                        // wheel centre in the newspaper
export const HUB_ANN = {x: HUB.x * REG.k + REG.x, y: HUB.y * REG.k + REG.y};
export const ANN = {x: 39, y: 158, w: 1102, h: 1105};                                       // announcement inside the Facebook screenshot
export const FINAL_K = 952 / ANN.w, PLATE_H = ANN.h * FINAL_K;                              // the announcement ends on the film's own plate: x 64 → 1016, top 280
export const CUT = {k: 0.93, x: 470, y: 650};                                               // where both wheels meet at F528: announcement scale, wheel centre on frame
/** wheel centre on frame and scale for a newspaper drawn at k */
export const newsAt = (p: number) => { const k0 = NEWS_K, k1 = CUT.k * REG.k; const x0 = NEWS_X + HUB.x * k0, y0 = NEWS_Y + HUB.y * k0;
  return {k: k0 * Math.pow(k1 / k0, p), x: x0 + (CUT.x - x0) * p, y: y0 + (CUT.y - y0) * p}; };
export const annAt = (p: number) => { const x1 = 64 + (HUB_ANN.x - ANN.x) * FINAL_K, y1 = 280 + (HUB_ANN.y - ANN.y) * FINAL_K;
  return {k: CUT.k * Math.pow(FINAL_K / CUT.k, p), x: CUT.x + (x1 - CUT.x) * p, y: CUT.y + (y1 - CUT.y) * p}; };
