// Which source frame is on screen at each film frame. Keys are [film frame, source frame]; between keys the speed changes smoothly and never reverses by accident.
// Source windows are the ones named in the brief. Nothing outside them is ever extracted.
import {pchip} from "../v20/path.ts";
import {T} from "./cuts.ts";
export type Src = "BatchCraft" | "LaundryLane" | "Pulo-Sereno" | "KP-Quest";
type Shot = {src: Src; from: number; to: number; keys: [number, number][]};
export const SHOTS = {
  pulo3A: {src: "Pulo-Sereno", from: T.curtain, to: T.marquee, keys: [[T.curtain, 445], [T.curtain + 21, 466], [T.curtain + 60, 500], [T.marquee, 562]]},
  laundry2B: {src: "LaundryLane", from: T.marquee, to: T.iris + 16, keys: [[T.marquee, 1118], [T.iris, 1272], [T.iris + 16, 1283]]},
  batch1A: {src: "BatchCraft", from: T.iris, to: T.moves + 16, keys: [[T.iris, 217], [T.iris + 36, 268], [T.iris + 60, 294], [T.iris + 158, 384], [T.iris + 246, 502], [T.moves - 32, 540], [T.moves - 4, 563], [T.moves, 565], [T.moves + 16, 565.5]]},
  laundry2Ab: {src: "LaundryLane", from: T.moves, to: T.door, keys: [[T.moves, 829], [T.moves + 14, 846], [T.door - 14, 950], [T.door, 956]]},
  kpA: {src: "KP-Quest", from: T.door, to: T.plaza, keys: [[T.door, 146], [T.plaza, 312]]},
  kpB: {src: "KP-Quest", from: T.plaza, to: T.desk, keys: [[T.plaza, 890], [T.desk, 1046]]},
  kpC1: {src: "KP-Quest", from: T.desk, to: T.print, keys: [[T.desk, 1081], [T.desk + 30, 1132], [T.print, 1172]]},
  batch1Ba: {src: "BatchCraft", from: T.bars, to: T.list, keys: [[T.bars, 986], [T.list - 18, 1130], [T.list, 1142]]},
  laundry2Aa: {src: "LaundryLane", from: T.list, to: T.corridor, keys: [[T.list, 505], [T.corridor, 690]]},
  pulo3B1: {src: "Pulo-Sereno", from: T.corridor, to: T.world, keys: [[T.corridor, 1141], [T.world, 1262]]},
  kpC2: {src: "KP-Quest", from: T.person, to: T.villa, keys: [[T.person, 1174], [T.villa - 34, 1262], [T.villa, 1295]]},
  pulo3B2: {src: "Pulo-Sereno", from: T.weekend, to: T.build, keys: [[T.weekend, 1262], [T.build - 48, 1364], [T.build, 1402]]},
  batch1Bb: {src: "BatchCraft", from: T.business, to: T.answer, keys: [[T.business, 1213], [T.answer, 1318]]},
  batch1Bc: {src: "BatchCraft", from: T.done, to: T.back, keys: [[T.done, 1320], [T.back - 24, 1428], [T.back, 1439]]},
  // The same authentic frames, played in reverse on "backwards".
  batchBack: {src: "BatchCraft", from: T.back, to: T.dark, keys: [[T.back, 1439], [T.back + 12, 1432], [T.dark, 1332]]},
} satisfies Record<string, Shot>;
export type ShotId = keyof typeof SHOTS;
/** The first and last speeds carry on past the ends, so a shot is already moving when it is cut in and still moving when it is cut out. */
const through = (k: number[][]) => { const n = k.length, slope = (a: number[], b: number[]) => (b[1] - a[1]) / (b[0] - a[0]); return [[k[0][0] - 40, k[0][1] - 40 * slope(k[0], k[1])], ...k, [k[n - 1][0] + 40, k[n - 1][1] + 40 * slope(k[n - 2], k[n - 1])]]; };
const at = Object.fromEntries(Object.entries(SHOTS).map(([k, s]) => { const q = through(s.keys); return [k, pchip(q.map((x) => x[0]), q.map((x) => x[1]))]; })) as Record<ShotId, (f: number) => number>;
export const srcFrame = (id: ShotId, f: number) => at[id](f);
/** Slower than real time, neighbouring frames are cross-dissolved by their exact share, so slow footage does not stutter. No frame is invented. KP Quest pushes in on small text, where a dissolve doubles the letters, so it always shows one whole frame. */
export const sample = (id: ShotId, f: number) => {
  const x = at[id](f), rate = Math.abs(at[id](f + 0.5) - at[id](f - 0.5)), a = Math.floor(x + 1e-6), t = x - a;
  return rate > 0.93 || SHOTS[id].src === "KP-Quest" || t < 0.04 ? {a: Math.round(x), b: 0, t: 0} : t > 0.96 ? {a: a + 1, b: 0, t: 0} : {a, b: a + 1, t};
};
export const file = (id: ShotId, n: number) => `intermediates/q60/${SHOTS[id].src}/${String(n).padStart(4, "0")}.jpg`;
/** Source frames the brief excludes, as [first, last]. */
export const EXCLUDED: Record<Src, [number, number][]> = {BatchCraft: [[1704, 1845]], LaundryLane: [[432, 468], [1500, 1623]], "Pulo-Sereno": [[1080, 1139], [1740, 1932]], "KP-Quest": [[480, 636], [1428, 1536]]};
export const WINDOWS: Record<Src, [number, number][]> = {BatchCraft: [[216, 576], [984, 1152], [1212, 1440]], LaundryLane: [[504, 696], [828, 972], [1116, 1296]], "Pulo-Sereno": [[432, 576], [1140, 1404]], "KP-Quest": [[144, 372], [888, 1056], [1080, 1296]]};
