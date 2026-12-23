// Which whole source frame, or which two and in what share, stand on screen at a film frame. Nothing is synthesised between frames.
import {FOOTAGE} from "./verifiedFootageMap.ts";
import type {Shot} from "./revisedEDL.ts";
import {pchip} from "../v20/path.ts";
const cache = new Map<string, (f: number) => number>();
export const sourceFrame = (shot: Shot, f: number) => {
  if (!cache.has(shot.id)) { const k = shot.src!; cache.set(shot.id, k.length === 2 ? (x) => k[0][1] + ((x - k[0][0]) * (k[1][1] - k[0][1])) / (k[1][0] - k[0][0]) : pchip(k.map((p) => p[0]), k.map((p) => p[1]))); }
  return cache.get(shot.id)!(f);
};
export const sample = (shot: Shot, f: number) => {
  const s = FOOTAGE[shot.source!]; if (s.still) return {a: 0, b: 0, t: 0};
  const x = sourceFrame(shot, f), a = Math.floor(x + 1e-6), t = x - a, rate = sourceFrame(shot, f + 0.5) - sourceFrame(shot, f - 0.5);
  // Camera footage (24, 30 fps) keeps its own cadence. Screen recordings below full speed dissolve between neighbours so slow movement stays smooth.
  if (s.fps < 60) return {a, b: a, t: 0};
  if (s.whole || rate > 0.985 || rate < 0.01 || t < 0.04) return {a: Math.round(x), b: 0, t: 0};
  return t > 0.96 ? {a: a + 1, b: 0, t: 0} : {a, b: a + 1, t};
};
