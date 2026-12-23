// One rule for every picture: a source, a window on screen, and which source point sits at the window's centre.
import type {CSSProperties, ReactNode} from "react";
import {Easing, Img, staticFile} from "remotion";
import {FOOTAGE} from "../config/verifiedFootageMap";
import type {Shot} from "../config/revisedEDL";
import {sample} from "../config/sampling";
export type Rect = readonly [x: number, y: number, w: number, h: number];
export const FULL: Rect = [0, 0, 1080, 1920];
export const cl = (x: number) => Math.min(1, Math.max(0, x)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixR = (a: Rect, b: Rect, t: number): Rect => [0, 1, 2, 3].map((i) => mix(a[i], b[i], t)) as unknown as Rect;
/** Starts and stops gently. */
export const glide = Easing.bezier(0.45, 0, 0.15, 1);
/** Already moving at the cut, comes to rest. */
export const rest = Easing.bezier(0.16, 0.6, 0.25, 1);
export const go = (f: number, a: number, n: number, e: (t: number) => number = glide) => e(cl((f - a) / n));
export const Frame: React.FC<{shot: Shot; f: number; r?: Rect; cx: number; cy: number; k: number; style?: CSSProperties; children?: ReactNode}> = ({shot, f, r = FULL, cx, cy, k, style, children}) => {
  const s = FOOTAGE[shot.source!], {a, b, t} = sample(shot, f);
  const pic = (n: number, o: number) => <Img key={n} src={staticFile(s.still ? s.dir : `${s.dir}/${String(n).padStart(4, "0")}.jpg`)} style={{position: "absolute", width: s.w * k, height: s.h * k, maxWidth: "none", left: r[2] / 2 - cx * k, top: r[3] / 2 - cy * k, opacity: o}} />;
  return <div style={{position: "absolute", left: r[0], top: r[1], width: r[2], height: r[3], overflow: "hidden", ...style}}>{pic(a, 1)}{t ? pic(b, t) : null}{children}</div>;
};
