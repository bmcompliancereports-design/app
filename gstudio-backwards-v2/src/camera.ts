/* Where the camera is during the six dives. Plain numbers, so that tools/blur.py reads the same path the film is drawn with. */
export const STUDIO = 1367, HANG = 1.08, FULL = 1260;   // when the workspace starts to drift; the island hangs a little lower, so the lantern clears the sheet; a dot this big fills the frame
export const ORIGIN = [540, 700];
export const drift = (f: number, from: number) => 1 + 0.03 * Math.min(1, Math.max(0, (f - from) / 170));
/** where a point of the photograph lies on the film frame */
export const onPhoto = (x: number, y: number, z: number, low = 1): [number, number] => [ORIGIN[0] + ((540 + (x - 540) * low) - ORIGIN[0]) * z, ORIGIN[1] + (y * low - ORIGIN[1]) * z];
export type Dot = [number, number, number];
export const photo = (x: number, y: number, r: number, z = 1, low = 1): Dot => [...onPhoto(x, y, z, low), r * z * low];
/** for each dive: the dot it leaves through, the dot it comes out of */
export const DOTS: [Dot, Dot][] = [
  [[488, 880, 95], [790, 800, 110]],
  [photo(282, 1640, 46, drift(900, 786), HANG), [760, 540, 235]],
  [[540, 640, 165], photo(900, 204, 62)],
  [[314, 766, 54], photo(686, 112, 36)],
  [[540, 1345, 92], photo(428, 318, 9)],
  [photo(428, 318, 9, drift(1483, STUDIO)), [540, 1060, 7]]];
export const DIVES: [number, number, number][] = [[682, 14, 18], [831, 14, 17], [1021, 13, 16], [1158, 12, 17], [1268, 12, 17], [1414, 13, 15]];   // middle, frames in, frames out
export const zoom = (d: number, t: number) => { const [m, a, b] = DIVES[d]; return t < m ? Math.pow(Math.max(0, (t - m + a) / a), 2.4) : Math.pow(Math.max(0, 1 - (t - m) / b), 3.2); };
/** pure zoom about one fixed point, so that the dot reaches the middle of the frame exactly when it fills it */
export const lens = ([x, y, r]: Dot, k: number) => { const top = FULL / r, s = Math.pow(top, k), fx = (540 - top * x) / (1 - top), fy = (960 - top * y) / (1 - top); return {s, tx: fx * (1 - s), ty: fy * (1 - s), x: fx + s * (x - fx), y: fy + s * (y - fy), r: r * s}; };
/** [fixed point x, y, scale] at time t, or null when the camera rests */
export const camera = (t: number) => { const d = DIVES.findIndex(([m, a, b]) => t > m - a && t < m + b); if (d < 0) return null; const dot = DOTS[d][t < DIVES[d][0] ? 0 : 1], top = FULL / dot[2];
  return [(540 - top * dot[0]) / (1 - top), (960 - top * dot[1]) / (1 - top), Math.pow(top, zoom(d, t))]; };
