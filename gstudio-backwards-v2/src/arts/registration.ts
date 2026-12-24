/* One place for the geometry both artworks share. All numbers are source pixels of the supplied images, from a SIFT match of the two images. tools/registration.py checks the result on the rendered film. */
export const NEWS_K = 0.875, NEWS_X = 72 - 27 * NEWS_K, NEWS_Y = 756 - 385 * NEWS_K;      // newspaper → film, State A
export const PHOTO = {x: 72, y: 756, w: 1070 * NEWS_K, h: 541 * NEWS_K};                    // the printed photograph on the film frame
export const REG = {k: 1.2166641, x: 4.501, y: -190.898};                                 // newspaper artwork → announcement artwork: scale and translation only
export const HUB = {x: 405, y: 575};                                                        // wheel centre in the newspaper
export const HUB_ANN = {x: HUB.x * REG.k + REG.x, y: HUB.y * REG.k + REG.y};
export const ANN = {x: 39, y: 158, w: 1102, h: 1105};                                       // announcement inside the Facebook screenshot
export const FINAL_K = 952 / ANN.w, PLATE_H = ANN.h * FINAL_K;                              // the announcement ends on the film's own plate: x 64 → 1016, top 280
/** One path through the cut. `p` 0 → 1 is shared by both pictures, so the wheel keeps its centre, its size and its speed when F528 changes the picture. k is the announcement's scale. */
export const wheelAt = (p: number) => { const k0 = NEWS_K / REG.k, x0 = NEWS_X + HUB.x * NEWS_K, y0 = NEWS_Y + HUB.y * NEWS_K, x1 = 64 + (HUB_ANN.x - ANN.x) * FINAL_K, y1 = 280 + (HUB_ANN.y - ANN.y) * FINAL_K;
  return {k: k0 * Math.pow(FINAL_K / k0, p), x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p}; };
