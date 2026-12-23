// Geometry shared by every scene, the taken-apart covers, and the finale. Pure maths, also read by the scripts.
import * as THREE from "three";
import {ANCHOR as A, BREATH, CUTS, LOCKUP, on, STORE} from "./grid.ts";

export const VIEW = {width: 1080, height: 1920, aspect: 1080 / 1920};
const rad = THREE.MathUtils.degToRad;

/** d = W / (2 * aspect * fill * tan(vFOV / 2)); the height constraint wins when the plane is tall. */
export const dockDistance = (w: number, h: number, fovDeg: number, fill: number, fillY = 0.9) => {
  const t = Math.tan(rad(fovDeg) / 2);
  return Math.max(w / (2 * VIEW.aspect * fill * t), h / (2 * fillY * t));
};

/** Paper: `curl` bows the sheet, `twist` warps its corners, `back` is what is printed on the other side. */
export type Bend = {curl: number; twist: number; phase: number; back?: string};
/** One spoken word of a caption: it rises out of its line at `at`. */
export type Word = {text: string; at: number; font: "sans" | "serif"; color?: string};
export type Label = {words: Word[]; color: string; align: "left" | "center" | "right"; out?: number; max: number};
/** `flat`: no falloff with distance. `round`: a disc of diameter w. `label`: a caption, h is the type size and pos its baseline. */
export type Plane = {flat?: boolean; round?: boolean; color?: string; label?: Label; bend?: Bend; alpha?: boolean; id: string; tex: string; w: number; h: number; pos: THREE.Vector3; quat: THREE.Quaternion; keepLit?: boolean; transparent?: boolean; order?: number; crop?: [number, number, number, number]; dim?: number; shade?: number; lift?: number};

/** Piecewise cubic Hermite with Fritsch-Carlson slopes: first derivative is continuous at every key and it never overshoots a hold. */
export const pchip = (xs: number[], ys: number[]) => {
  const n = xs.length, h: number[] = [], s: number[] = [], m = new Array<number>(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; s[i] = (ys[i + 1] - ys[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) {
    if (s[i - 1] * s[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / s[i - 1] + b / s[i]); }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
  };
};

const W = 3.2, H = 1.8;
export const FOV = 42;

// ---------- type that comes away from its picture ----------
export const LIFTED = ["Project-GABAY", "Villa-Solara-StayDirect", "Pulo-Sereno", "BatchCraft", "info"];
/** Splits a cover into its picture and its type, and stands the type `z` in front. */
export const lift = (planes: Plane[], z: number): Plane[] => planes.flatMap((p) => [
  {...p, tex: `${p.tex}-base`},
  {...p, id: `${p.id}-type`, tex: `${p.tex}-type`, pos: new THREE.Vector3(0, 0, 0.006 + z).applyQuaternion(p.quat).add(p.pos), transparent: true, order: 3},
]);

/** BuildQuote in three layers at the origin: ground, house, type. */
export const buildQuotePlanes = (o: number): Plane[] => {
  const q = new THREE.Quaternion(), hx = (690 + 1672) / 2 / 1672 - 0.5, hw = (982 / 1672) * W;
  return [
    {id: "bq-base", tex: "bq-base", w: W, h: H, pos: v(0, 0, 0), quat: q.clone(), order: 1},
    {id: "bq-house", tex: "bq-house", w: hw, h: H, pos: v(hx * W, 0, 0.004 + 1.15 * o), quat: q.clone(), order: 2},
    {id: "bq-type", tex: "bq-type", w: W, h: H, pos: v(0, 0, 0.008 + 2.3 * o), quat: q.clone(), transparent: true, order: 3},
  ];
};

export const full = 2 / Math.tan(rad(FOV) / 2);
export const yaw = (d: number, x = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(x), rad(d), 0, "YXZ"));
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Perpendicular pose in front of a plane. `up` slides the camera along the plane, so the work sits lower in frame with no keystone. */
export const dockPose = (pos: THREE.Vector3, quat: THREE.Quaternion, w: number, h: number, fill: number, up = 0) => {
  const d = dockDistance(w, h, FOV, fill);
  return {p: new THREE.Vector3(0, up, d).applyQuaternion(quat).add(pos), q: quat.clone()};
};
export const lookPose = (p: THREE.Vector3, target: THREE.Vector3) => {
  const m = new THREE.Matrix4().lookAt(p, target, new THREE.Vector3(0, 1, 0));
  return {p, q: new THREE.Quaternion().setFromRotationMatrix(m)};
};
// ---------- Mer-Nel's: four framings of the ganache, then the storefront ----------
const CAKE: [number, number, number, number][] = [[0, 0, 1, 1], [0.02, 0.56, 0.4, 0.94], [0.18, 0.12, 0.76, 0.7], [0.46, 0.44, 0.96, 0.94]];
const recede = pchip([STORE, STORE + 18, STORE + 240, LOCKUP], [1.05, 1.01, 0.97, 0.5]), dim = pchip([STORE + 240, STORE + 282], [1, 0]);
export const finalePlanes = (f: number): Plane[] => {
  if (f < STORE) { const i = Math.floor((f - A) / 12); return [{id: `cake-${i + 1}`, tex: "cake", w: 2.25, h: 4, pos: v(0, 0, 0), quat: yaw(0), crop: CAKE[i]}]; }
  return [{id: "store", tex: "store", w: W, h: W, pos: v(0, 0.1, 0), quat: yaw(0), crop: [0.145, 0, 0.8117, 1], dim: dim(f)}];
};
export const finaleCam = (f: number) => ({fov: FOV, q: yaw(0), p: v(0, 0, f < STORE ? full * (0.985 - 0.0025 * ((f - A) % 12)) : dockDistance(W, W, FOV, recede(f), 2))});

// ---------- the breath: only the dot is left. Then one clean cut line is drawn out of it ----------
const SLICE = pchip([BREATH[1] + 1, on(A - 114, 1), on(A - 57, 1), on(A - 28, 1), A], [0, 0.08, 0.42, 0.7, 1]);
export const breath = (f: number) => {
  const k = f < BREATH[1] ? 0 : SLICE(f), w = 2.105 * k;
  return {planes: (k > 0.002 ? [{id: "slice", tex: "WHITE", w, h: 0.0075, pos: v(-0.98 + w / 2, 0.02, 0), quat: yaw(0)}] : []).concat({id: "point", tex: "", color: "#DB2E29", round: true, flat: true, w: 0.075, h: 0.075, pos: v(-0.98, 0.02, 0.01), quat: yaw(0)} as never) as Plane[], cam: {fov: FOV, p: v(0, 0, full), q: yaw(0)}};
};

/** Frame-indexed stills for everything that moves: source frame = in + (film frame - start) * fps / 60. */
export const SEQ: Record<string, {start: number; count: number; fps: number; index?: (f: number) => number}> = {
  c1: {start: CUTS.painter, count: 176, fps: 80000 / 3361}, c2: {start: CUTS.painterBack, count: 240, fps: 24}, open: {start: 0, count: 600, fps: 60},
  wpulo: {start: CUTS.sea, count: 130, fps: 30}, wbc: {start: CUTS.kitchen + 40, count: 130, fps: 30}, store: {start: STORE, count: 145, fps: 24},
  // Four different moments of the pour, 12 film frames each at the clip's own 30 fps.
  cake: {start: A, count: 30, fps: 30, index: (f) => [0, 24, 8, 16][Math.floor((f - A) / 12)] + Math.floor(((f - A) % 12) / 2)},
};
