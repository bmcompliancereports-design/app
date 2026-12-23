// "Everything starts from one point." The red dot of G. Studio is the need; each line of the voice opens it into another room.
import * as THREE from "three";
import {CUTS, on, VO} from "./grid.ts";
import {buildQuotePlanes, dockPose, FOV, full, lift, lookPose, pchip, v, yaw} from "./path.ts";
import type {Plane, Word} from "./path.ts";

export type Cam = {fov: number; p: THREE.Vector3; q: THREE.Quaternion};
export type Scene = {planes: Plane[]; cam: Cam; bg?: string};
const INK = "#050505", CREAM = "#F1EDE5", RED = "#DB2E29", GREEN = "#12291B", DUSK = "#231527", NAVY = "#06142B", PAPER = "#FFFFFF";
const sm = (x: number) => THREE.MathUtils.smootherstep(x, 0, 1), cl = (x: number) => THREE.MathUtils.clamp(x, 0, 1), mix = THREE.MathUtils.lerp;
const out3 = (x: number) => 1 - (1 - cl(x)) ** 3, eu = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Seconds inside the second recording, as a film frame. */
const t = (sec: number) => VO.F.from + sec * 60;
const still = (z: number, x = 0, y = 0): Cam => ({fov: FOV, p: v(x, y, full * z), q: yaw(0)});
/** Fixes a layout drawn for a camera at (0, 0, full) to a camera that moves. */
const hud = (cam: Cam, planes: Plane[]) => planes.map((p) => ({...p, pos: p.pos.clone().sub(v(0, 0, full)).applyQuaternion(cam.q).add(cam.p), quat: cam.q.clone().multiply(p.quat)}));

// ---------- type: each word rises on the moment it is spoken ----------
const S = (text: string, at: number, color?: string): Word => ({text, at, font: "sans", color}), I = (text: string, at: number, color?: string): Word => ({text, at, font: "serif", color});
const line = (words: Word[], size: number, x: number, y: number, color: string, more: {z?: number; align?: "left" | "center" | "right"; out?: number} = {}, z = more.z ?? 0.02, k = (full - z) / full): Plane =>
  ({id: `line-${words.map((w) => w.text).join("-")}`, tex: "", w: 0, h: size * k, pos: v(x * k, y * k, z), quat: yaw(0), flat: true, transparent: true, order: 6, label: {words, color, align: more.align ?? "left", out: more.out, max: 1.84 * k}});
const disc = (id: string, d: number, x: number, y: number, z: number, color?: string, tex = "", crop?: Plane["crop"]): Plane => ({id, tex, color, w: d, h: d, crop, round: true, flat: true, pos: v(x, y, z), quat: yaw(0)});
/** The dot opens: red first, then the next room inside it. The frame is full on `at`, which is where the scene changes. */
const bloom = (f: number, at: number, x: number, y: number, d: number, next: string, z = 0.7): Plane[] => {
  const s = (full - z) / full, a = cl((f - at + 19) / 15) ** 2.6, b = cl((f - at + 13) / 13) ** 2.2;
  return [...(a > 0 ? [disc("bloom-a", mix(d, 8.4, a) * s, x * s, y * s, z, RED)] : []), ...(b > 0 ? [disc("bloom-b", 8.4 * b * s, x * s, y * s, z + 0.01, next)] : [])];
};
const pop = (f: number, a: number, n = 20) => { const k = cl((f - a) / n); return k >= 1 ? 1 : 1 - Math.exp(-6 * k) * Math.cos(k * 5.2) * (1 - k); };

// ---------- "newsletters, infographics, even flowcharts": each one is on screen while it is named ----------
const NEWS = 1800, INFO = 1853, FLOW = 1934;
const MADE = {news: {pos: v(2.7, -0.15, -1.2), q: yaw(-13), w: 2.0, h: 2.0 * 1.373}, info: {pos: v(5.5, 0.35, -0.4), q: yaw(10), w: 2.1, h: 2.1 * (1991 / 1560)}, flow: {pos: v(8.4, -0.3, -1.4), q: yaw(-11), w: 2.2, h: 2.2 * (2336 / 1750)}};
const track = (keys: {f: number; p: THREE.Vector3; q: THREE.Quaternion}[]) => {
  for (let i = 1; i < keys.length; i++) if (keys[i].q.dot(keys[i - 1].q) < 0) keys[i].q.set(-keys[i].q.x, -keys[i].q.y, -keys[i].q.z, -keys[i].q.w);
  const xs = keys.map((k) => k.f), P = (["x", "y", "z"] as const).map((a) => pchip(xs, keys.map((k) => k.p[a]))), Q = (["x", "y", "z", "w"] as const).map((a) => pchip(xs, keys.map((k) => k.q[a])));
  return (f: number): Cam => ({fov: FOV, p: v(P[0](f), P[1](f), P[2](f)), q: new THREE.Quaternion(Q[0](f), Q[1](f), Q[2](f), Q[3](f)).normalize()});
};
const at = (s: {pos: THREE.Vector3; q: THREE.Quaternion; w: number; h: number}, fill: number) => dockPose(s.pos, s.q, s.w, s.h, fill, -0.28);
export const madeCam = track([
  {f: CUTS.planes, ...dockPose(v(0, 0, 0), yaw(0), 2.25, 4, 1.03)}, {f: on(1748), ...lookPose(v(-1.7, 0.35, 6.4), v(3.4, 0.05, -1.2))},
  {f: on(NEWS), ...at(MADE.news, 0.84)}, {f: INFO - 14, ...at(MADE.news, 0.88)}, {f: on(INFO + 6), ...at(MADE.info, 0.84)}, {f: FLOW - 16, ...at(MADE.info, 0.89)}, {f: on(FLOW + 4), ...at(MADE.flow, 0.86)}, {f: CUTS.start, ...at(MADE.flow, 0.94)},
]);
const made = (f: number): Scene => {
  const cam = madeCam(f), {news, info, flow} = MADE, say = (w: Word[], out: number, size = 0.36) => line(w, size, 0, -1.6, CREAM, {align: "center", out});
  const open = pchip([INFO - 14, INFO + 10, INFO + 34, FLOW - 18, FLOW], [0.05, 0.62, 0.55, 0.08, 0.05])(f);
  return {cam, planes: [
    {id: "painting", tex: "art2", w: 2.25, h: 4, crop: [0.1057, 0, 0.8943, 1], pos: v(0, 0, 0), quat: yaw(0)},
    {id: "icymi", tex: "icymi", w: 1.9, h: 2.85, pos: v(-0.34, 0.1, -0.5).applyQuaternion(news.q).add(news.pos), quat: news.q.clone().multiply(eu(0, 0, 0.13))},
    {id: "news", tex: "saligan", w: news.w, h: news.h, pos: news.pos.clone(), quat: news.q.clone().multiply(eu(0, 0, -0.025))},
    ...lift([{id: "info", tex: "info", w: info.w, h: info.h, pos: info.pos.clone(), quat: info.q.clone()}], open),
    {id: "flow", tex: "flow", w: flow.w, h: flow.h, pos: flow.pos.clone(), quat: flow.q.clone()},
    ...hud(cam, [say([I("newsletters,", NEWS - 4)], INFO - 6), say([I("infographics,", INFO)], FLOW - 22), say([S("even", 1917), I("flowcharts.", FLOW - 3)], CUTS.start + 99, 0.3)]),
  ]};
};

// ---------- a blank page, reduced to the one thing it has to do ----------
const DOT = {x: -0.87, y: -0.95, d: 0.17}, AWAY = 2146;
const start = (f: number): Scene => {
  const s = CUTS.start, fall = out3((f - s + 9) / 52), k = sm((f - AWAY) / 24), sway = (1 - fall) * 1.4 + 0.05, end = CUTS.escape;
  const sheet: Plane = {id: "sheet", tex: "", color: PAPER, flat: true, w: 1.72 * (1 - k) + 0.01, h: 2.3 * (1 - k) + 0.01, pos: v(mix(0.16, DOT.x, k), mix(mix(4.2, -0.72, fall), DOT.y, k), mix(-0.3, 0, k)), quat: eu(-0.25 * (1 - fall) - 0.12, Math.sin(f / 37) * 0.12 + sway * 0.5, 0.1 + sway * 0.4 + k * 2.2), bend: {curl: 0.34 + sway * 0.3, twist: 0.05, phase: f / 26}};
  return {bg: CREAM, cam: still(mix(1.0, 0.965, (f - s) / (end - s))), planes: [
    ...(k < 1 ? [sheet] : []),
    line([S("Before", t(0.1))], 0.4, -0.95, 1.42, INK, {out: AWAY}), line([S("I", t(0.5)), S("design", t(0.58))], 0.4, -0.95, 1.04, INK, {out: AWAY}), line([S("a", t(0.98)), S("single", t(1.2))], 0.4, -0.95, 0.66, INK, {out: AWAY}), line([I("page,", t(1.46))], 0.72, -0.97, 0.1, INK, {out: AWAY, z: 0.4}),
    line([S("I", t(2.18)), S("start", t(2.34)), S("with", t(2.62))], 0.24, -0.95, 1.12, INK), line([S("what", t(2.8)), S("someone", t(2.96))], 0.3, -0.95, 0.74, INK), line([I("needs", t(3.28), RED)], 0.82, -0.98, 0.1, INK), line([S("to", t(3.5)), S("accomplish", t(3.68))], 0.3, -0.95, -0.32, INK),
    ...(k > 0.86 ? [disc("dot", DOT.d * (1 + 0.5 * Math.max(0, 1 - Math.abs(f - t(4.0)) / 9)), DOT.x, DOT.y, 0.03, RED)] : []), ...bloom(f, end, DOT.x, DOT.y, DOT.d, GREEN),
  ]};
};

// ---------- the perfect escape ----------
const SQ: Plane["crop"] = [731 / 1672, 0, 1, 1];
const escape = (f: number): Scene => {
  const s = CUTS.escape, sea = f >= CUTS.sea, a = sea ? CUTS.sea : s, e = f - a, grow = sea ? 1 : pop(f, s, 26), d = 2.02 * grow, tilt = (sea ? -1 : 1) * mix(0.2, 0.08, cl(e / 90));
  const card: Plane[] = sea ? [{id: "site", tex: "wpulo", w: 1.9, h: 1.069, flat: true, pos: v(0.14, -1.2, 0.5), quat: eu(-0.05, tilt, 0.02)}] : [{id: "villa-type", tex: "Villa-Solara-StayDirect-type", flat: true, transparent: true, order: 4, w: 1.78, h: 1.78 * (450 / 740), crop: [80 / 1672, 1 - 722 / 941, 820 / 1672, 1 - 272 / 941], pos: v(mix(1.9, -0.02, out3((f - s - 20) / 28)), -0.98, mix(1.4, 0.5, out3((f - s - 20) / 28))), quat: eu(0, tilt, 0)}];
  return {bg: sea ? DUSK : GREEN, cam: still(mix(1.0, 0.95, (f - s) / (CUTS.kitchen - s))), planes: [
    disc("port", d, 0.02, -0.12, -0.25, undefined, sea ? "Pulo-Sereno-base" : "Villa-Solara-StayDirect-base", SQ), ...card,
    line([I("Sometimes,", t(4.71))], 0.24, -0.93, 1.56, CREAM), line([S("it’s", t(5.5)), S("finding", t(5.9))], 0.33, -0.93, 1.2, CREAM),
    line([S("the", CUTS.sea + 1), S("perfect", t(6.32))], 0.33, -0.93, 1.2, CREAM), line([I("escape.", t(6.58))], 0.8, -0.97, 0.58, CREAM, {z: 0.45}),
    ...bloom(f, CUTS.kitchen, 0.02, -0.12, 0.05, NAVY),
  ].filter((p) => !(sea ? p.id.includes("finding") : p.id.includes("the-perfect")))};
};

// ---------- tomorrow's kitchen: the dot is a plate ----------
const PLATE = [(2164 - 714) / 2880, (801 - 714) / 1620, (2164 + 714) / 2880, (801 + 714) / 1620];
const kitchen = (f: number): Scene => {
  const s = CUTS.kitchen, grow = pop(f, s, 30), come = out3((f - t(8.42)) / 30);
  const plate = disc("plate", 2.7 * grow, 0.1, -1.14, -0.35, undefined, "BatchCraft-base", [PLATE[0], 1 - PLATE[3], PLATE[2], 1 - PLATE[1]]);
  plate.quat = eu(0, 0, -0.5 + (f - s) / 260);
  return {bg: NAVY, cam: still(mix(1.0, 0.95, (f - s) / (CUTS.queue - s))), planes: [
    plate, {id: "site", tex: "wbc", w: 1.9, h: 1.069, flat: true, pos: v(mix(-3, -0.02, come), -1.36, 0.45), quat: eu(-0.04, mix(-0.7, 0.13, come), 0.02)},
    line([I("Sometimes,", t(7.52))], 0.24, -0.93, 1.62, CREAM), line([S("it’s", t(8.24)), S("knowing", t(8.44))], 0.3, -0.93, 1.32, CREAM), line([S("exactly", t(8.88)), S("what", t(9.36))], 0.3, -0.93, 1.02, CREAM),
    line([I("tomorrow’s", t(9.52))], 0.56, -0.95, 0.6, CREAM, {z: 0.45}), line([S("kitchen", t(9.96)), S("needs.", t(10.32))], 0.3, -0.93, 0.26, CREAM, {z: 0.45}),
    ...bloom(f, CUTS.queue, 0.1, -1.1, 0.05, PAPER),
  ]};
};

// ---------- bago ka pa pumila: a line of people, and the one who already knows ----------
const Q = {n: 9, x0: -0.84, dx: 0.21, y: -1.66, d: 0.115};
const queue = (f: number): Scene => {
  const s = CUTS.queue, up = out3((f - s) / 30), j = sm((f - t(14.36)) / 26), x = mix(Q.x0 + Q.dx * (Q.n - 1), Q.x0 - 0.02, j);
  return {bg: PAPER, cam: still(mix(1.0, 0.96, (f - s) / (CUTS.problems - s))), planes: [
    ...[["#A6192E", -1], ["#F2B705", 0], ["#0F4C9A", 1]].map(([color, i]) => ({id: `flag-${i}`, tex: "", color: color as string, flat: true, w: 0.76, h: 0.07, pos: v((i as number) * 0.76, 1.965, -0.02), quat: yaw(0)})),
    {id: "charter", tex: "Project-GABAY-base", flat: true, w: 1.98, h: 1.98 * (1220 / 1350), crop: [1440 / 2880, 1 - 1420 / 1620, 2790 / 2880, 1 - 200 / 1620], pos: v(0.02, mix(-2.4, -0.08, up), -0.1), quat: eu(0, 0, mix(0.12, 0, up))},
    line([I("At", CUTS.queue + 1), I("minsan,", t(11.3))], 0.36, -0.93, 1.5, RED), line([S("simpleng", t(12.16)), S("malaman", t(12.56))], 0.262, -0.93, 1.16, INK), line([S("ang", t(12.96)), S("kailangan", t(13.1)), S("mo", t(13.6))], 0.262, -0.93, 0.88, INK),
    line([S("bago", t(13.84)), S("ka", t(14.12)), S("pa", t(14.24)), I("pumila.", t(14.38))], 0.3, -0.93, -1.34, INK),
    ...Array.from({length: Q.n - 1}, (_, i) => { const a = pop(f, s + 16 + i * 5, 16), step = Q.dx * sm((j * 1.5 - i * 0.05)) ; return disc(`q${i}`, Math.max(0.001, Q.d * a), Q.x0 + i * Q.dx + step, Q.y, 0, INK); }),
    ...(f > s + 58 ? [disc("you", Q.d * pop(f, s + 58, 16), x, Q.y + Math.sin(j * Math.PI) * 0.3, 0.05, RED)] : []), ...bloom(f, CUTS.problems, Q.x0 - 0.02, Q.y, Q.d, INK),
  ]};
};

// ---------- different problems: BuildQuote taken apart ----------
const bqFrom = (x: number, y: number, z: number, T: [number, number, number]) => lookPose(v(x, y, z), v(...T));
const bqCam = track([{f: CUTS.problems, ...bqFrom(-3.3, -3.0, 6.2, [-0.25, 0.95, 1.1])}, {f: CUTS.problems + 36, ...bqFrom(-2.4, -3.4, 6.3, [-0.1, 1.0, 1.1])}, {f: CUTS.experiences, ...bqFrom(-1.4, -3.2, 6.7, [-0.1, 0.95, 1.05])}]);
const problems = (f: number): Scene => {
  const cam = bqCam(f), o = pchip([CUTS.problems - 4, CUTS.problems + 24, CUTS.experiences], [0.1, 1, 1.12])(f);
  return {cam, planes: [...buildQuotePlanes(o), ...hud(cam, [line([S("Different", t(15.44))], 0.4, -0.93, 1.42, CREAM), line([I("problems.", t(15.76))], 0.66, -0.96, 0.92, CREAM)])]};
};

// ---------- different experiences, one perspective: scattered works that only line up from a single point ----------
const COVERS = ["Villa", "bq-cover", "Jukebox", "GABAY", "Pulo", "Laundry", "KP", "BatchCraft", "MemberCircle", "BANTAY"];
const G = [".XXX.", "XXXXX", "XX.XX", "XX...", "XX...", "XX.XX", "XX.XX", "XX..X", "XX..X", "XXXXX", ".XXX."], GW = 0.336, GH = GW * 0.5625, GAP = 0.012, GX = -0.15, GY = 0.42, EYE = v(0, 0, full);
export const LAND = on(3161);
export const CARDS = G.flatMap((r, j) => [...r].flatMap((c, i) => (c === "X" ? [{i, j}] : []))).map(({i, j}, n) => {
  const s = [0.5, 1.5, 0.8, 1.95, 1.1, 0.64, 1.7, 0.94, 1.3][(n * 5 + j) % 9] + 0.1 * rnd(n, 1);
  return {tex: COVERS[(i * 3 + j * 7 + (j >> 1)) % 10], s, x: GX + (i - 2) * (GW + GAP), y: GY + (5 - j) * (GH + GAP), n};
});
const GDOT = {x: 0.91, y: GY - 5 * (GH + GAP) + 0.02, d: 0.23, s: 0.7};
const away = (x: number, y: number, s: number) => v(x, y, 0).sub(EYE).multiplyScalar(s).add(EYE);
export const oneCam = track([
  {f: CUTS.experiences, ...lookPose(v(-2.5, -0.9, 1.7), v(0.7, -0.75, -1.9))}, {f: 3062, ...lookPose(v(-2.3, -0.7, 2.5), v(0.4, -0.75, -1.4))}, {f: 3104, ...lookPose(v(-1.7, -0.5, 3.9), v(0.1, -0.5, -0.8))}, {f: LAND, p: EYE.clone(), q: yaw(0)}, {f: CUTS.question, p: EYE.clone(), q: yaw(0)},
]);
export const onePlanes = (f: number): Plane[] => {
  const k = 1 - sm((f - 3100) / (LAND - 3100));
  return [...CARDS.map(({tex, s, x, y, n}) => ({id: `card-${n}`, tex, flat: true, w: GW * s, h: GH * s, pos: away(x, y, s), quat: eu(mix(-0.3, 0.3, rnd(n, 2)) * k, (mix(-0.5, 0.2, rnd(n, 3)) - 0.45) * k, mix(-0.16, 0.16, rnd(n, 4)) * k)})), {...disc("g-dot", GDOT.d * GDOT.s, 0, 0, 0, RED), pos: away(GDOT.x, GDOT.y, GDOT.s)}];
};
const one = (f: number): Scene => {
  const end = CUTS.question, cam = {...oneCam(f), fov: FOV - 1.6 * cl((f - LAND + 12) / (end - LAND + 12)) ** 1.5}; // a zoom, not a move: moving would break the alignment
 
  return {bg: CREAM, cam, planes: [...onePlanes(f), ...hud(cam, [
    line([S("Different", t(16.72))], 0.34, -0.93, -1.16, INK, {out: 3096, z: 3.6}), line([I("experiences.", t(17.02))], 0.62, -0.96, -1.62, INK, {out: 3096, z: 3.6}),
    line([S("One", t(18.12)), S("creative", t(18.54))], 0.34, -0.93, -1.16, INK, {z: 3.6}), line([I("perspective.", t(18.96))], 0.62, -0.96, -1.62, INK, {z: 3.6}),
    ...bloom(f, end, GDOT.x, GDOT.y, GDOT.d, RED, 4.4),
  ])]};
};

// ---------- the question, from him; then everything closes back into the dot ----------
export const POINT = {x: -0.98, y: 0.02, d: 0.075};
const question = (f: number): Scene => {
  const s = CUTS.question, end = CUTS.breath, c = sm((f - end + 22) / 20), z = mix(1.12, 1.03, (f - s) / (end - s)), W = 2.25 * z, H = 4 * z, R = mix(5.4, POINT.d, c), red = sm((f - end + 8) / 6);
  const cx = POINT.x * c, cy = POINT.y * c, face: Plane = disc("face", R, cx, cy, -0.02, undefined, "bg1", [(cx - R / 2) / W + 0.5, (cy - R / 2) / H + 0.5, (cx + R / 2) / W + 0.5, (cy + R / 2) / H + 0.5]);
  const o = end - 20;
  return {cam: still(1), planes: [
    c > 0 ? face : {id: "bg", tex: "bg1", flat: true, w: W, h: H, pos: v(0, 0, -0.02), quat: yaw(0)}, ...(red > 0 ? [{...disc("point", R, cx, cy, 0, RED), transparent: true, dim: red}] : []),
    line([S("What", t(20.14)), S("should", t(20.36))], 0.34, -0.93, -0.36, CREAM, {out: o}), line([S("your", t(20.56)), S("next", t(20.72))], 0.34, -0.93, -0.7, CREAM, {out: o}), line([I("project", t(20.96))], 0.62, -0.95, -1.2, CREAM, {out: o}), line([S("make", t(21.36)), S("possible?", t(21.52))], 0.34, -0.93, -1.6, CREAM, {out: o}),
  ]};
};

export const needsAt = (f: number): Scene => { const C = CUTS; return f < C.start ? made(f) : f < C.escape ? start(f) : f < C.kitchen ? escape(f) : f < C.queue ? kitchen(f) : f < C.problems ? queue(f) : f < C.experiences ? problems(f) : f < C.question ? one(f) : question(f); };
/** Every arrival in this part, on the grid, so the score can answer it. */
export const NEED_HITS = [on(NEWS), on(INFO + 6), on(FLOW + 4), on(CUTS.start), on(t(3.3)), on(CUTS.escape), on(CUTS.sea), on(CUTS.kitchen), on(t(9.6)), on(CUTS.queue), on(t(14.6)), on(CUTS.problems), on(CUTS.experiences), LAND, on(CUTS.question)];
export const NEED_CUTS = [CUTS.start, CUTS.escape, CUTS.sea, CUTS.kitchen, CUTS.queue, CUTS.problems, CUTS.experiences, CUTS.question];
