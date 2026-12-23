// Which scene a frame belongs to, and the scenes built around the founder: opening, painter, artworks, papers, portrait, wall.
import * as THREE from "three";
import {CUTS, on} from "./grid.ts";
import {breath, cameraAt, dockDistance, dockPose, FOV, finaleCam, finalePlanes, full, lookPose, pchip, planesAt, v, yaw} from "./path.ts";
import type {Plane} from "./path.ts";

type Scene = {planes: Plane[]; cam: {fov: number; p: THREE.Vector3; q: THREE.Quaternion}};
const mix = THREE.MathUtils.lerp, sm = (x: number) => THREE.MathUtils.smootherstep(x, 0, 1), rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const eu = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const still = (z: number, y = 0) => ({fov: FOV, p: v(0, y, full * z), q: yaw(0)});
const fill = (tex: string, more: Partial<Plane> = {}): Plane => ({id: tex, tex, w: 2.25, h: 4, pos: v(0, 0, 0), quat: yaw(0), ...more});

const opening = (): Scene => ({planes: [fill("open")], cam: still(1)});
const painter = (f: number): Scene => f < CUTS.painterBack ? {planes: [fill("c1")], cam: still(pchip([CUTS.painter, CUTS.painterBack], [0.985, 0.93])(f))} : {planes: [fill("c2")], cam: still(pchip([CUTS.painterBack, CUTS.art], [0.93, 0.985])(f))};

// ---------- artworks: four originals hung at different depths; the camera swings between them on the beat ----------
const AW = 2.9, AH = AW * (1654 / 1180);
const ART = [0, 1, 2, 3].map((i) => ({pos: v([0, 3.5, 1.1, 4.7][i], [0, -2.2, -6.0, -8.0][i], [0, -1.7, 0.4, -1.4][i]), quat: eu(0, [0.1, -0.2, 0.16, -0.12][i], [-0.012, 0.02, -0.018, 0][i])}));
export const ART_AT = [834, 890, 946, 1003].map((f) => on(f, 1));
const artCam = (() => {
  const k = ART.flatMap(({pos, quat}, i) => { const a = ART_AT[i], b = ART_AT[i + 1] ?? CUTS.papers + 10; return [{f: i ? a + 7 : a, ...dockPose(pos, quat, AW, AH, 0.93)}, {f: b - 13, ...dockPose(pos, quat, AW, AH, 0.985)}]; });
  const xs = k.map((x) => x.f), P = (["x", "y", "z"] as const).map((a) => pchip(xs, k.map((x) => x.p[a]))), Q = (["x", "y", "z", "w"] as const).map((a) => pchip(xs, k.map((x) => x.q[a])));
  return (f: number) => ({fov: FOV, p: v(P[0](f), P[1](f), P[2](f)), q: new THREE.Quaternion(Q[0](f), Q[1](f), Q[2](f), Q[3](f)).normalize()});
})();
const artworks = (f: number): Scene => ({planes: ART.map((a, i) => ({id: `art${i}`, tex: `art${i}`, w: AW, h: AH, pos: a.pos.clone(), quat: a.quat.clone()})), cam: artCam(f)});

// ---------- papers: a storm of real pages, a pattern, a few calculated moves, a climb, then the one that matters ----------
const PRINT = ["icymi", "w0", "w2", "w4", "w8", "saligan", "w1", "w6", "w3", "w7", "w5"], COLS = 5, ROWS = 8, SW = 1.14, SH = 1.52, GX = 1.26, GY = 1.66, FAR = -8.6;
const HERO = 4 * COLS + 2, T0 = CUTS.papers, SNAP = on(1200), MOVES = [on(1256), on(1284), on(1312)], LIFT = on(1326), LAND = on(1368);
export const PAPER_HITS = [SNAP, ...MOVES, LAND];
const step = (f: number, at: number) => sm((f - at + 7) / 14);
const camY = pchip([T0, SNAP, MOVES[0] - 8, LIFT + 14, LAND, CUTS.man], [-0.9, -0.5, -0.4, 1.25, 1.25, 1.25]);
const paperCam = (f: number) => { const e = f - T0, calm = sm((f - LIFT) / 40); return {fov: FOV, p: v(Math.sin(e / 70) * 0.35 * (1 - calm), camY(f), 0), q: eu(0.05 * (1 - calm), Math.sin(e / 60) * 0.06 * (1 - calm), Math.sin(e / 83) * 0.045 * (1 - calm))}; };
const sheet = (i: number, f: number): Plane => {
  const c = i % COLS, r = Math.floor(i / COLS), hero = i === HERO, tex = hero ? "award" : PRINT[(c * 2 + r * 4) % PRINT.length];
  const w = SW, h = hero ? SW * (1402 / 1122) : tex === "icymi" ? SW * 1.5 : tex === "saligan" ? SW * 1.373 : SH;
  const slot = v((c - 2) * GX, (r - 3.5) * GY, FAR);
  // Calculated moves: neighbouring columns trade places by exactly one row, in opposite directions, on the beat.
  slot.y += (c % 2 ? 1 : -1) * GY * (step(f, MOVES[0]) - step(f, MOVES[1])) + (c % 2 ? -0.5 : 0.5) * GY * step(f, MOVES[2]);
  const born = T0 - 95 + rnd(i, 1) * 95, home = SNAP + (c + (ROWS - r)) * 2.6 - 14, u = THREE.MathUtils.clamp((f - born) / (home - born), 0, 1), e = 1 - (1 - u) ** 1.7, side = rnd(i, 2) > 0.5 ? 1 : -1;
  const from = v(side * mix(1.6, 4.2, rnd(i, 3)), mix(-4.6, 1.4, rnd(i, 4)), mix(1.2, -2.2, rnd(i, 5))), mid = v(-side * mix(0.3, 2.4, rnd(i, 6)), mix(-1.8, 2.4, rnd(i, 7)), mix(-3.4, -7, rnd(i, 8)));
  const pos = from.clone().multiplyScalar((1 - e) ** 2).add(mid.multiplyScalar(2 * e * (1 - e))).add(slot.clone().multiplyScalar(e * e)), wild = (1 - sm(u)) * 1;
  let q = eu(mix(-3.4, 3.4, rnd(i, 9)) * wild, mix(-2.6, 2.6, rnd(i, 10)) * wild, mix(-2.2, 2.2, rnd(i, 11)) * wild), bend = {curl: 0.5 * wild + 0.02, twist: mix(-0.35, 0.35, rnd(i, 12)) * wild, phase: f / 11 + i, back: PRINT[(i + 3) % PRINT.length]}, shade = 1;
  if (hero) {
    const k = sm((f - LIFT) / (LAND - LIFT)), push = sm((f - LAND) / (CUTS.man - LAND)), z = -dockDistance(w, h, FOV, mix(0.93, 0.975, push));
    pos.lerp(v(0, camY(f) + 0.0, z), k); pos.x += Math.sin(k * Math.PI) * 0.5; q = q.multiply(eu(Math.sin(k * Math.PI) * 0.55, k * Math.PI * 2, Math.sin(k * Math.PI) * -0.3));
    bend = {...bend, curl: bend.curl + Math.sin(k * Math.PI) * 0.45, twist: Math.sin(k * Math.PI) * 0.25, back: "w0"};
  } else {
    // The rest let go of the wall and drift off, leaving the page alone.
    const g = Math.max(0, f - LIFT - 2 - rnd(i, 13) * 26) / 60, s = g * g * (3 - Math.min(2, g)) * 0.5;
    if (g > 0) { pos.add(v((c - 2 || side * 0.6) * 1.1 * s, mix(-0.6, 1.2, rnd(i, 14)) * s, -2.4 * s)); q = q.multiply(eu(mix(-1.4, 1.4, rnd(i, 15)) * s, mix(-1.5, 1.5, rnd(i, 16)) * s, mix(-0.8, 0.8, rnd(i, 17)) * s)); bend.curl += Math.min(0.4, 0.35 * s); shade = Math.max(0, 1 - g * 0.62); }
  }
  return {id: `sheet-${i}`, tex, w, h, pos, quat: q, bend, shade};
};
const papers = (f: number): Scene => ({planes: Array.from({length: COLS * ROWS}, (_, i) => sheet(i, f)).filter((p) => p.shade! > 0.01), cam: paperCam(f)});

// ---------- rows of work sliding over a portrait, one cell per beat, neighbours in opposite directions ----------
const CW = 1.02, CH = (CW * 9) / 16;
type Cell = string | null;
const rows = (f: number, t0: number, sets: Cell[][], y0: number, enter: number, z = 0.35): Plane[] => sets.flatMap((cells, r) => {
  const dir = r % 2 ? -1 : 1, first = Math.ceil((t0 - on(t0, 1)) / 28.125); let n = 0;
  for (let k = first; k < 12; k++) if ((k + r) % 2 === 0) n += sm((f - on(t0, 1) - k * 28.125 + 6) / 19);
  const come = 1 - (1 - THREE.MathUtils.clamp((f - enter - r * 4) / 26, 0, 1)) ** 3, L = cells.length * CW;
  return cells.flatMap((c, i) => {
    if (!c) return [];
    const x = ((((i * CW + dir * n * CW + L / 2) % L) + L) % L) - L / 2 + dir * (come - 1) * 3.4; if (Math.abs(x) > 2.4) return [];
    const text = c.startsWith("t:"), art = /^art/.test(c), page = /^(w\d|icymi|saligan|award|flow|info)/.test(c);
    const crop: Plane["crop"] = art ? [0, 0.42, 1, 0.42 + 0.4013] : c === "award" ? [0, 0.33, 1, 0.33 + 0.45] : c === "icymi" ? [0, 0.6, 1, 0.6 + 0.375] : page ? [0, 0.555, 1, 0.555 + (c === "saligan" ? 0.41 : 0.42)] : undefined;
    return [{id: `cell-${r}-${i}`, tex: c, w: CW, h: CH, crop, pos: v(x, y0 - r * CH, z), quat: yaw(0), transparent: text, order: text ? 4 : 3}];
  });
});

// ---------- the man behind G. Studio: wall, title, him, name, each on its own plane ----------
const M0 = CUTS.man, ROWS_IN = on(1621, 1), MW = 4.5, MH = (MW * 1086) / 1448;
const rise = (a: number) => pchip([a, a + 18], [0, 1]);
const line = (id: string, w: number, h: number, x: number, y: number, z: number, r: number, order: number): Plane[] => r <= 0 ? [] : [{id, tex: id, w, h: h * r, crop: [0, 1 - r, 1, 1], pos: v(x, y - (h * (1 - r)) / 2, z), quat: yaw(0), transparent: true, order}];
const manCam = (f: number) => { const x = pchip([M0, ROWS_IN, CUTS.planes], [-0.42, 0.12, 0.3])(f), z = pchip([M0, ROWS_IN, CUTS.planes], [full * 0.9, full * 1.0, full * 1.03])(f); return {fov: FOV, ...lookPose(v(x, 0.05, z), v(x * 0.25, 0, 0))}; };
const man = (f: number): Scene => ({
  planes: [
    {id: "redwall", tex: "redwall", w: 9.6, h: 7.2, pos: v(0.2, 0.4, -1.6), quat: yaw(0)},
    ...line("THE MAN", 2.02, 0.62, 0, 1.6, -0.75, rise(M0 + 2)(f), 1), ...line("BEHIND", 2.02, 0.7, 0, 1.03, -0.75, rise(M0 + 9)(f), 1),
    {id: "man", tex: "man", w: MW, h: MH, pos: v(-0.72, -2.34 + MH / 2, 0), quat: yaw(0), transparent: true, order: 2},
    ...line("G. STUDIO", 1.6, 0.345, 0, -1.02, 0.4, f < ROWS_IN - 26 ? rise(M0 + 20)(f) : 1 - sm((f - ROWS_IN + 26) / 12), 5),
    ...(f > ROWS_IN - 14 ? rows(f, ROWS_IN, [["art0", null, "w2", "Pulo", null, "flow"], [null, "Villa", "art3", null, "icymi", "Jukebox"], ["w4", null, "BatchCraft", "art1", null, "award"]], -0.52, ROWS_IN - 14) : []),
  ],
  cam: manCam(f),
});

// ---------- the wall: every site in motion over three portraits, a new one every three beats ----------
const W0 = CUTS.wall, BG = [0, 3, 6].map((k) => Math.round(on(3942) + k * 28.125));
export const WALL_CUTS = BG;
const SETS: Cell[][] = [
  ["wpulo", null, "t:MABAIT NAMAN ’YAN", "Atelier", null, "wbc"], [null, "wkp", "MemberCircle", null, "t:TASTE IS A PRACTICE", "wll"], ["Villa", "t:PROOF OF WORK", null, "wbc", "GABAY", null],
  [null, "wll", "Jukebox", null, "wpulo", "t:ANG MAHAL NG LIBRE"], ["bq-cover", null, "wkp", "BANTAY", null, "Pulo"],
];
const wall = (f: number): Scene => {
  const i = BG.filter((b) => f >= b).length - 1, t = (f - BG[Math.max(0, i)]) / 85, x = mix(-0.16, 0.16, i % 2 ? 1 - t : t);
  return {planes: [{id: "bg", tex: `bg${Math.max(0, i)}`, w: 2.95, h: 5.244, pos: v(0, 0, -0.9), quat: yaw(0)}, ...rows(f, W0, SETS, 0.6, W0 - 26)], cam: {fov: FOV, ...lookPose(v(x * 2.2, 0.06, full * mix(1.03, 0.97, t)), v(0, 0, 0))}};
};

/** Everything outside the travelling camera that needs its own hit in the score. */
export const HITS = [18, 46, 74].map((f) => on(f, 1)).concat(on(356), on(440), ART_AT.slice(1), PAPER_HITS, on(1537), on(1621, 1), BG);
export const sceneAt = (f: number): Scene => f < CUTS.painter ? opening() : f < CUTS.art ? painter(f) : f < CUTS.papers ? artworks(f) : f < CUTS.man ? papers(f) : f < CUTS.planes ? man(f)
  : f >= CUTS.wall && f < CUTS.quiet ? wall(f) : f >= 4434 ? {planes: f < 4770 ? finalePlanes(f) : [], cam: finaleCam(f)} : f >= 4268 ? breath(f) : {planes: planesAt(f), cam: cameraAt(f)};
