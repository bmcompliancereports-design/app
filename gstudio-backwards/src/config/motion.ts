import {Easing, interpolate} from "remotion";

export const CURVES = {
  snap: Easing.bezier(0.22, 1, 0.36, 1),
  drift: Easing.bezier(0.37, 0, 0.63, 1),
  mask: Easing.bezier(0.76, 0, 0.24, 1),
  exit: Easing.bezier(0.55, 0, 1, 0.45),
  settle: Easing.bezier(0.16, 1, 0.3, 1),
} as const;
export type Curve = keyof typeof CURVES;

export const tween = (frame: number, start: number, end: number, from: number, to: number, curve: Curve = "drift") => {
  if (end <= start) return frame < start ? from : to;
  return interpolate(frame, [start, end], [from, to], {
    easing: CURVES[curve],
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

export type Transition = "CUT" | "BOTTOM" | "TOP" | "LEFT" | "RIGHT" | "DIAGONAL" | "CARD" | "SPLIT" | "TYPE" | "DARK_HERO";

/** Clip-path for the masked entrances. Undefined once the mask is fully open. */
export const maskClip = (t: Transition, frame: number, frames: number): string | undefined => {
  if (frame >= frames) return undefined;
  const p = tween(frame, 0, frames, 0, 1, "mask");
  const hidden = `${(1 - p) * 100}%`;
  switch (t) {
    case "BOTTOM": return `inset(${hidden} 0 0 0)`;
    case "TOP": return `inset(0 0 ${hidden} 0)`;
    case "LEFT": return `inset(0 ${hidden} 0 0)`;
    case "RIGHT": return `inset(0 0 0 ${hidden})`;
    case "DIAGONAL": {
      const x = -12 + 124 * p;
      const c = (v: number) => Math.min(100, Math.max(0, v));
      return `polygon(0% 0%, ${c(x)}% 0%, ${c(x - 12)}% 100%, 0% 100%)`;
    }
    default: return undefined;
  }
};
