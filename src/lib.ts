import { Easing } from 'remotion';
export const LINEN = '#F5F1E9', ESPRESSO = '#211D19', TERRA = '#B93620';
export const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Progress between two film frames, clamped. */
export const p = (f: number, a: number, b: number) => cl((f - a) / (b - a));
export const site = Easing.bezier(0.22, 1, 0.36, 1);
export const smooth = (k: number) => k * k * (3 - 2 * k);
/** Critically damped spring, 0 to 1, no bounce. */
export const crit = (sec: number, w: number) => (sec <= 0 ? 0 : 1 - (1 + w * sec) * Math.exp(-w * sec));
/** Slightly under-damped: the one small settle on the sigh. */
export const settle = (sec: number, w: number, z = 0.72) => { if (sec <= 0) return 0; const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * sec) * (Math.cos(d * sec) + ((z * w) / d) * Math.sin(d * sec)); };
export type Pt = [number, number];
export const toPath = (q: Pt[]) => 'M' + q.map((a) => a[0].toFixed(1) + ' ' + a[1].toFixed(1)).join('L');

/* ---- the Act 1 thread: underline, then loops round each margin note, then a crowded tangle ---- */
const U = 1024;
const line: Pt[] = Array.from({ length: 90 }, (_, i) => { const k = i / 89; return [mix(-50, 812, k), U + Math.sin(k * 7) * 5 * (1 - k)]; });
const bez = (a: Pt, b: Pt, c: Pt, d: Pt, n = 50): Pt[] => Array.from({ length: n }, (_, i) => { const u = (i + 1) / n, v = 1 - u; return [0, 1].map((j) => v ** 3 * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * c[j] + u ** 3 * d[j]) as Pt; });
const coil = (cx: number, cy: number, rx: number, ry: number, a0: number, turns: number, shrink: number, dir = 1, n = 170): Pt[] => Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = a0 + dir * k * turns * Math.PI * 2, s = mix(1, shrink, k), w = Math.sin(a * 0.5) * 9; return [cx + Math.cos(a) * rx * s + w, cy + Math.sin(a) * ry * s + Math.cos(a * 0.37) * 7]; });
const join = (a: Pt[], b: Pt[], bulge: [number, number, number, number]): Pt[] => { const e = a[a.length - 1], s = b[0]; return [...a, ...bez(e, [e[0] + bulge[0], e[1] + bulge[1]], [s[0] + bulge[2], s[1] + bulge[3]], s), ...b]; };
const kids = coil(742, 520, 236, 118, 0.2, 2.3, 0.72, -1), rel = coil(420, 1212, 372, 116, -2.6, 2.4, 0.8, -1);
const knot = [...coil(540, 880, 520, 330, 0.6, 1.6, 0.8, 1), ...[]];
const s1 = join(line, kids, [190, -10, 60, 240]); const L1 = s1.length;
const s2 = join(s1, rel, [-330, 120, -120, -260]); const L2 = s2.length;
export const TANGLE: Pt[] = join(s2, knot, [260, 30, 120, 150]);
export const CUM = (() => { let s = 0; return TANGLE.map((q, i) => (s += i ? Math.hypot(q[0] - TANGLE[i - 1][0], q[1] - TANGLE[i - 1][1]) : 0)); })();
export const TOTAL = CUM[CUM.length - 1];
export const MARK = { under: CUM[line.length - 1], kids: CUM[L1 - 1], rel: CUM[L2 - 1] };
export const REST = 1060; // where the thread lies after the sigh
