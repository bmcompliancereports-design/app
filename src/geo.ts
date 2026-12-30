import { cl, mix, p, REST, site, smooth } from './lib';
/** Every rectangle and thread position in f673-1873, as pure functions of the film frame. Used by the film and by scripts/check.ts. */
export type Rect = { x: number; y: number; w: number; h: number };
export type Line = { x0: number; x1: number; y: number; sag?: number };
const mr = (a: Rect, b: Rect, k: number): Rect => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k) });
export const about = (r: Rect, s: number, cx = 540, cy = 770): Rect => ({ x: cx + (r.x - cx) * s, y: cy + (r.y - cy) * s, w: r.w * s, h: r.h * s });
export const FILE: Record<string, string> = { habi: 'habi-whole-s', hamog: 'hamog-s', escolta: 'escolta-s', amalfi: 'amalfi-s', hardin: 'hardin-s', intramuros: 'intramuros-s', piedra: 'piedra-whole-s' };

/* ---- Shot 1: the collection. Order is the thread's wake, bottom to top, so the last to land is Habi. ---- */
export const GRID: [string, Rect, number][] = [
  ['piedra', { x: 400, y: 830, w: 320, h: 427 }, 10], ['escolta', { x: 90, y: 670, w: 285, h: 380 }, 17], ['hardin', { x: 750, y: 640, w: 240, h: 320 }, 24], ['amalfi', { x: 400, y: 560, w: 320, h: 240 }, 17],
  ['intramuros', { x: 750, y: 290, w: 240, h: 320 }, 10], ['hamog', { x: 400, y: 290, w: 320, h: 240 }, 24], ['habi', { x: 90, y: 290, w: 280, h: 350 }, 17]];
export const lift = (f: number) => -1140 * smooth(p(f, 673, 712)) ** 1.15;
export const cover1 = (i: number, f: number): { r: Rect; o: number; dim: number } => { const [, r, d] = GRID[i], at = 690 + i * 6, k = site(p(f, at, at + 34)), out = smooth(p(f, 796, 838));
  const q = about({ ...r, y: r.y + (1 - k) * 40 + d * (0.5 - p(f, 690, 840)) }, mix(0.88, 1, k), r.x + r.w / 2, r.y + r.h / 2); return { r: i === 6 ? q : about(q, 1 - 0.07 * out, 540, 800), o: p(f, at, at + 7), dim: i === 6 ? 1 : 1 - out }; };

/* ---- Shot 2: her link. The card is always 840 x 1120; Habi is mounted on it whole. ---- */
export const CARD: Rect = { x: 120, y: 210, w: 840, h: 1120 }, PHOTO: Rect = { x: 200, y: 262, w: 680, h: 850 };
export const breathe = (f: number) => (f < 840 ? mix(1, 0.988, p(f, 796, 840)) : mix(0.988, 1, p(f, 840, 1108))) * (1 - 0.015 * Math.sin(Math.PI * p(f, 1108, 1118)));
export const photo = (f: number): Rect => { const a = mr(cover1(6, Math.min(f, 840)).r, PHOTO, smooth(p(f, 796, 874))); return mr(a, { x: 92, y: 202, w: 896, h: 1120 }, smooth(p(f, 1118, 1142))); };
export const board = (f: number): Rect => mr(photo(f), CARD, site(p(f, 840, 882)));
export const part = (f: number) => 600 * smooth(p(f, 1127, 1153)) ** 1.2;

/* ---- Shot 3: one camera. The vertical path is a function of scale, so it can never wander. ---- */
export const CSS = 840 / 540, onCard = (cssY: number) => 210 + cssY * CSS;
const herm = (a: number, b: number, va: number, vb: number, k: number, d: number) => { const k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * a + (k3 - 2 * k2 + k) * d * va + (-2 * k3 + 3 * k2) * b + (k3 - k2) * d * vb; };
export const cam3 = (f: number) => { const s = f < 1152 ? 1 : f < 1235 ? herm(1, 2.1, 0.001, 0.0065, p(f, 1152, 1235), 83) : f < 1300 ? herm(2.1, 2.4, 0.0065, 0.0005, p(f, 1235, 1300), 65) : 2.4 + 0.0005 * (f - 1300) * (1 - 0.002 * (f - 1300));
  const t1 = 700 - 770 - (onCard(553) - 770) * 2.1, t2 = 740 - 770 - (onCard(597) - 770) * 2.4, b = (t2 - (1.4 / 1.1) * t1) / (1.96 - 1.4 * 1.1), a = t1 / 1.1 - 1.1 * b; return { s, t: a * (s - 1) + b * (s - 1) ** 2 }; };
export const toScreen = (y: number, f: number) => { const { s, t } = cam3(f); return 770 + (y - 770) * s + t; };

/* ---- Shot 4 ---- */
export const push4 = (f: number) => 1 + 0.035 * p(f, 1349, 1440);
export const ENVELOPE: Rect = { x: 120, y: 490, w: 840, h: 560 };

/* ---- Shot 7: seven objects, one direction ---- */
export const SEVEN: [string, number, number][] = [['habi', 28, 0.8], ['hamog', 27, 4 / 3], ['escolta', 25, 0.75], ['amalfi', 23, 4 / 3], ['hardin', 22, 0.75], ['intramuros', 20, 0.75], ['piedra', 19, 0.75]];
export const START = SEVEN.map((_, i) => 1710 + SEVEN.slice(0, i).reduce((s, q) => s + q[1], 0));
export const card7 = (i: number, f: number): Rect & { tilt: number } => { const [, l, ar] = SEVEN[i], k = (f - START[i]) / l, [mw, mh] = ar > 1 ? [880, 660] : [800, 1070], w0 = Math.min(mw, mh * ar), s = (0.94 + 0.01 * i) * (0.94 + 0.06 * k), w = w0 * s, h = w / ar;
  return { x: 540 - w / 2 + (k - 0.5) * l, y: 770 - h / 2, w, h, tilt: (i % 2 ? -1 : 1) * 1.1 }; };
export const which7 = (f: number) => { for (let i = 6; i > 0; i--) if (f >= START[i] - 0.01) return i; return 0; };

/* ---- the thread ---- */
export const thread = (f: number): Line | null => {
  if (f < 673) return { x0: -60, x1: 1140, y: REST };
  if (f < 840) { const y = REST + lift(f); return y < -60 ? null : { x0: -60, x1: 1140, y, sag: 70 * Math.sin(Math.PI * p(f, 673, 712)) }; }
  if (f < 1040) return null;
  if (f < 1349) { // under the address, then her name, then her seats, then out to the right
    const g = f < 1152 ? breathe(f) : 1, a = { x0: 200, x1: 540, y: 1284 }, n = { x0: 540 - 118 * CSS, x1: 540 + 118 * CSS, y: onCard(583) }, q = { x0: 540 - 32 * CSS, x1: 540 + 32 * CSS, y: onCard(612) };
    const cx = (c: number) => 120 + c * CSS, s1 = { x0: cx(400), x1: cx(505) }, s2 = { x0: cx(322), x1: cx(388) }; // it always travels beside the words, never through them
    const go = (from: number, to: number) => smooth(p(f, from, to)), v = (u: 'x0' | 'x1' | 'y') => u === 'y' ? mix(mix(a.y, n.y, go(1133, 1160)), q.y, go(1251, 1276)) : mix(mix(mix(mix(a[u], s1[u], go(1118, 1138)), n[u], go(1156, 1175)), s2[u], go(1236, 1254)), q[u], go(1273, 1299)), { s } = cam3(f), X = (x: number) => 540 + (x - 540) * s * g;
    const y = f < 1152 ? 770 + (v('y') - 770) * g : toScreen(v('y'), f), out = p(f, 1334, 1349) ** 2;
    const x0 = X(v('x0')), x1 = X(v('x1')), head = f < 1086 ? site(p(f, 1040, 1085)) * 0.4 + smooth(p(f, 1040, 1085)) * 0.6 : 1; return { x0: x0 + out * 800, x1: mix(x0, x1, head) + out * 800, y };
  }
  if (f < 1440) { const g = push4(f), k = p(f, 1356, 1370), dn = site(p(f, 1370, 1384)), y = 770 + (mix(886, 945, dn) - 770) * g, open = smooth(p(f, 1426, 1439));
    if (k <= 0) return null; const x1 = mix(-60, 835, smooth(k)); return { x0: -60, x1: mix(mix(x1, 720, dn), 1140, smooth(p(f, 1424, 1431))), y: mix(y, 700, open) }; }
  if (f >= 1700 && f < 1874) return { x0: -60, x1: 1140, y: 770 };
  return null; // f1440-1699: the thread is the real cord, at y=700
};
export const cl01 = cl;
