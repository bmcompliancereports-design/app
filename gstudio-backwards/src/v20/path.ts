// One world, one camera path. Pure maths, shared by the renderer and by scripts/v20/verify-camera.mjs.
import * as THREE from "three";

export const VIEW = {width: 1080, height: 1920, aspect: 1080 / 1920};
const rad = THREE.MathUtils.degToRad;

/** d = W / (2 * aspect * fill * tan(vFOV / 2)); the height constraint wins when the plane is tall. */
export const dockDistance = (w: number, h: number, fovDeg: number, fill: number, fillY = 0.9) => {
  const t = Math.tan(rad(fovDeg) / 2);
  return Math.max(w / (2 * VIEW.aspect * fill * t), h / (2 * fillY * t));
};

export type Plane = {id: string; tex: string; w: number; h: number; pos: THREE.Vector3; quat: THREE.Quaternion; keepLit?: boolean; transparent?: boolean; order?: number; crop?: [number, number, number, number]; dim?: number};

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
const FOV = 42;

// ---------- type that comes away from its picture ----------
export const LIFTED = ["AtelierBook", "MemberCircle", "Jukebox", "KP-Quest", "Ang-Saligan", "Project-GABAY", "Project-BANTAY", "Villa-Solara-StayDirect", "Pulo-Sereno", "BatchCraft", "LaundryLane"];
const IDLE = 0.4;
/** Holds during which a work opens, then closes flat so the approved cover is seen whole before the camera leaves. */
const OPENINGS: Record<string, [number, number]> = {"ring-AtelierBook": [3052, 3092], "ring-MemberCircle": [3124, 3164], "ring-Jukebox": [3274, 3314], "ring-KP-Quest": [3348, 3392], "cas-Villa-Solara-StayDirect": [3447, 3508], "cas-Pulo-Sereno": [3536, 3586]};
/** How far the type travels and which way the cover tips. Dark ink stays over its own cover, because it would vanish against the black room. */
const POSE: Record<string, {far: number; pitch: number; yaw: number}> = {
  "ring-AtelierBook": {far: 1.15, pitch: -13, yaw: 23}, "ring-MemberCircle": {far: 2.0, pitch: -25, yaw: 13}, "ring-Jukebox": {far: 2.0, pitch: -25, yaw: 13}, "ring-KP-Quest": {far: 2.0, pitch: -25, yaw: 13},
  "cas-Villa-Solara-StayDirect": {far: 1.9, pitch: 24, yaw: 12}, "cas-Pulo-Sereno": {far: 1.1, pitch: -13, yaw: 24},
};
const opening = Object.fromEntries(Object.entries(OPENINGS).map(([id, [a, b]]) => {
  const k = [a - 22, a + 4, a + 4 + (b - a) * 0.22, b - 9, b, b + 18];
  return [id, {lift: pchip(k, [IDLE, POSE[id].far, POSE[id].far * 0.95, 0, 0, IDLE]), turn: pchip(k, [0, 1, 0.96, 0, 0, 0])}];
}));
const lift = (planes: Plane[], frame: number): Plane[] => planes.flatMap((p) => {
  if (!LIFTED.includes(p.tex)) return [p];
  const o = opening[p.id], z = o ? o.lift(frame) : IDLE, k = o ? o.turn(frame) : 0;
  const quat = p.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(o ? POSE[p.id].pitch : 0) * k, rad(o ? POSE[p.id].yaw : 0) * k, 0, "YXZ")));
  return [
    {...p, quat, tex: `${p.tex}-base`},
    {...p, id: `${p.id}-type`, quat, tex: `${p.tex}-type`, pos: new THREE.Vector3(0, 0, 0.006 + z).applyQuaternion(quat).add(p.pos), transparent: true, order: 3},
  ];
});

// ---------- elliptical gallery (REF_05) ----------
const RING = {rx: 4.5, rz: 4.3, tilt: rad(27)};
const RING_IDS = ["AtelierBook", "MemberCircle", "kp", "Jukebox", "KP-Quest", "Ang-Saligan", "Project-GABAY", "Project-BANTAY"];
const ringTurn = pchip([2960, 3049, 3095, 3121, 3167, 3193, 3245, 3271, 3317, 3343, 3427, 3480], [-1.3, 0, 0.012, 1, 1.012, 2, 2.012, 3, 3.012, 4, 4.03, 4.35]);
const ringPlanes = (frame: number): Plane[] =>
  RING_IDS.map((id, i) => {
    const th = ((i - ringTurn(frame)) / 8) * Math.PI * 2;
    const z = RING.rz * Math.cos(th), back = RING.rz - z;
    return {
      id: `ring-${id}`, tex: id, w: W, h: H,
      pos: new THREE.Vector3(RING.rx * Math.sin(th), back * Math.sin(RING.tilt), RING.rz - back * Math.cos(RING.tilt)),
      quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.62 * Math.sin(th), 0)),
    };
  });

// ---------- perspective depth cascade (REF_04) ----------
const C0 = new THREE.Vector3(6.4, 6.4, -1.6), STEP = new THREE.Vector3(1.0, 1.22, -1.75);
const CQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(-6), rad(-34), 0, "YXZ"));
const CASCADE_IDS = ["Villa-Solara-StayDirect", "Pulo-Sereno", "pulo", "BatchCraft", "LaundryLane"];
const cascadePlanes = (): Plane[] => CASCADE_IDS.map((id, i) => ({id: `cas-${id}`, tex: id, w: W, h: H, pos: C0.clone().addScaledVector(STEP, i), quat: CQ.clone()}));

// ---------- BuildQuote, taken apart ----------
const BQ_POS = new THREE.Vector3(3.2, 15.6, -7.2);
const BQ_Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(-2), rad(10), 0, "YXZ"));
export const bqOpen = pchip([3676, 3706, 3716, 3738], [0, 1, 1.04, 0]);
const buildQuotePlanes = (frame: number): Plane[] => {
  const o = bqOpen(frame), at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(BQ_Q).add(BQ_POS);
  const hx = (690 + 1672) / 2 / 1672 - 0.5, hw = (982 / 1672) * W;
  return [
    {id: "bq-base", tex: "bq-base", w: W, h: H, pos: at(0, 0, 0), quat: BQ_Q.clone(), order: 1},
    {id: "bq-house", tex: "bq-house", w: hw, h: H, pos: at(hx * W, 0, 0.004 + 1.15 * o), quat: BQ_Q.clone(), order: 2},
    {id: "bq-type", tex: "bq-type", w: W, h: H, pos: at(0, 0, 0.008 + 2.3 * o), quat: BQ_Q.clone(), transparent: true, order: 3},
  ];
};

// ---------- BatchCraft in motion (Clip 09, 1078 x 606) ----------
const BC_POS = new THREE.Vector3(-0.7, 2.6, -1.6).applyQuaternion(BQ_Q).add(BQ_POS), BC_H = (W * 606) / 1078;
const BC_Q = BQ_Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(-14), 0)));

export const planesAt = (frame: number): Plane[] => [...lift([...ringPlanes(frame), ...cascadePlanes()], frame), ...buildQuotePlanes(frame), {id: "bc", tex: "bc", w: W, h: BC_H, pos: BC_POS.clone(), quat: BC_Q.clone()}];

// ---------- camera ----------
type Key = {f: number; p: THREE.Vector3; q: THREE.Quaternion; label?: string};
export type Dock = {name: string; plane: string; from: number; to: number; fill: number};

/** Perpendicular pose in front of a plane. `up` slides the camera along the plane, so the work sits lower in frame with no keystone. */
const dockPose = (pos: THREE.Vector3, quat: THREE.Quaternion, w: number, h: number, fill: number, up = 0) => {
  const d = dockDistance(w, h, FOV, fill);
  return {p: new THREE.Vector3(0, up, d).applyQuaternion(quat).add(pos), q: quat.clone()};
};
const lookPose = (p: THREE.Vector3, target: THREE.Vector3) => {
  const m = new THREE.Matrix4().lookAt(p, target, new THREE.Vector3(0, 1, 0));
  return {p, q: new THREE.Quaternion().setFromRotationMatrix(m)};
};
const front = new THREE.Vector3(0, 0, RING.rz), flat = new THREE.Quaternion();
const ringDock = (fill: number) => dockPose(front, flat, W, H, fill, 0.95);
const ringWide = (x: number) => lookPose(new THREE.Vector3(x, 1.9, 14.6), new THREE.Vector3(0, 1.35, 1));
const cas = (i: number, fill: number, up = 0) => dockPose(C0.clone().addScaledVector(STEP, i), CQ, W, H, fill, up);
const bq = (x: number, y: number, z: number, T: [number, number, number] = [0.05, 0.1, 1.1]) => {
  const p = new THREE.Vector3(x, y, z).applyQuaternion(BQ_Q).add(BQ_POS), t = new THREE.Vector3(...T).applyQuaternion(BQ_Q).add(BQ_POS);
  return lookPose(p, t);
};
const cascadeView = lookPose(new THREE.Vector3(3.3, 6.5, 7.4), C0.clone().addScaledVector(STEP, 1.1));

const KEYS: Key[] = [
  {f: 2960, ...ringWide(-1.6)},
  {f: 3052, ...ringDock(0.88)}, {f: 3092, ...ringDock(0.92)},
  {f: 3107, ...ringDock(0.8)},
  {f: 3124, ...ringDock(0.88)}, {f: 3164, ...ringDock(0.92)},
  {f: 3179, ...ringDock(0.8)},
  {f: 3196, ...ringDock(0.94)}, {f: 3242, ...ringDock(0.98)},
  {f: 3257, ...ringDock(0.8)},
  {f: 3274, ...ringDock(0.88)}, {f: 3314, ...ringDock(0.92)},
  {f: 3329, ...ringDock(0.74)},
  {f: 3348, ...ringDock(0.86)}, {f: 3392, ...ringDock(0.9)},
  {f: 3424, ...cascadeView},
  {f: 3447, ...cas(0, 0.88, 0.35)}, {f: 3508, ...cas(0, 0.94, 0.3)},
  {f: 3536, ...cas(1, 0.88, 0.35)}, {f: 3586, ...cas(1, 0.94, 0.3)},
  {f: 3611, ...cas(2, 0.97)}, {f: 3668, ...cas(2, 1.0)},
  {f: 3694, ...bq(-3.5, -4.0, 6.6)}, {f: 3726, ...bq(-2.5, -4.3, 6.6)},
  {f: 3737, ...bq(-1.0, -1.7, 8.9, [-0.25, 0.1, 0.5])},
  {f: 3749, ...dockPose(BQ_POS, BQ_Q, W, H, 0.95)},
  {f: 3768, ...dockPose(BC_POS, BC_Q, W, BC_H, 0.93)}, {f: 3792, ...dockPose(BC_POS, BC_Q, W, BC_H, 0.98)},
].map((k) => k as Key);
for (let i = 1; i < KEYS.length; i++) if (KEYS[i].q.dot(KEYS[i - 1].q) < 0) { const q = KEYS[i].q; q.set(-q.x, -q.y, -q.z, -q.w); }

const xs = KEYS.map((k) => k.f);
const P = (["x", "y", "z"] as const).map((a) => pchip(xs, KEYS.map((k) => k.p[a])));
const Q = (["x", "y", "z", "w"] as const).map((a) => pchip(xs, KEYS.map((k) => k.q[a])));

export const cameraAt = (f: number) => ({
  fov: FOV,
  p: new THREE.Vector3(P[0](f), P[1](f), P[2](f)),
  q: new THREE.Quaternion(Q[0](f), Q[1](f), Q[2](f), Q[3](f)).normalize(),
});

export const DOCKS: Dock[] = [
  {name: "AtelierBook", plane: "ring-AtelierBook", from: 3052, to: 3092, fill: 0.92},
  {name: "MemberCircle", plane: "ring-MemberCircle", from: 3124, to: 3164, fill: 0.92},
  {name: "KP Quest showcase", plane: "ring-kp", from: 3196, to: 3242, fill: 0.98},
  {name: "Jukebox", plane: "ring-Jukebox", from: 3274, to: 3314, fill: 0.92},
  {name: "KP Quest", plane: "ring-KP-Quest", from: 3348, to: 3392, fill: 0.9},
  {name: "Villa Solara", plane: "cas-Villa-Solara-StayDirect", from: 3447, to: 3508, fill: 0.94},
  {name: "Pulo Sereno", plane: "cas-Pulo-Sereno", from: 3536, to: 3586, fill: 0.94},
  {name: "Pulo Sereno showcase", plane: "cas-pulo", from: 3611, to: 3668, fill: 1.0},
  {name: "BuildQuote", plane: "bq-base", from: 3749, to: 3749, fill: 0.95},
  {name: "BatchCraft in motion", plane: "bc", from: 3768, to: 3792, fill: 0.98},
];
export const BOUNDARIES = [3107, 3179, 3257, 3329, 3427, 3528, 3600, 3684, 3749];
export const WORLD = {from: 2960, to: 3792};

// ---------- Act II-III: the painting becomes one of the works ----------
const full = 2 / Math.tan(rad(FOV) / 2);
const yaw = (d: number, x = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(x), rad(d), 0, "YXZ"));
const wordIn = (a: number) => pchip([a, a + 16], [0, 1]);
const WORDS = [{id: "PATTERNS", at: wordIn(1786), pos: [1.2, -2.1, 0.34]}, {id: "STRUCTURE", at: wordIn(1894), pos: [1.2, -4.4, 0.2]}] as const;
export const WORD_W = 4.05, WORD_H = 0.9;
const act2Planes = (f: number): Plane[] => {
  const out: Plane[] = [{id: "painting", tex: f < 1118 ? "c1" : "c2", w: 2.25, h: 4, pos: new THREE.Vector3(), quat: yaw(0)}];
  if (f < 1680) return out;
  out.push({id: "doom", tex: "doom", w: 2.25, h: 4, pos: new THREE.Vector3(2.75, 0.45, -1.3), quat: yaw(-14)});
  out.push(...lift([{id: "saligan", tex: "Ang-Saligan", w: W, h: H, pos: new THREE.Vector3(0.45, -3.42, 0.75), quat: yaw(12)}], f));
  out.push({id: "ww", tex: "ww", w: W, h: H, pos: new THREE.Vector3(2.3, -5.5, -0.5), quat: yaw(-10)});
  for (const w of WORDS) { const r = w.at(f); if (r > 0) out.push({id: w.id, tex: w.id, w: WORD_W, h: WORD_H * r, crop: [0, 1 - r, 1, 1], pos: new THREE.Vector3(0, (-WORD_H * (1 - r)) / 2, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), rad(8)).add(new THREE.Vector3(...w.pos)), quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rad(8)), transparent: true, order: 2}); }
  return out;
};
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const A2: Key[] = [
  {f: 676, p: v(0, 0, full * 0.99), q: yaw(0)}, {f: 1118, p: v(0, 0, full * 0.965), q: yaw(0)}, {f: 1684, p: v(0, 0, full * 0.965), q: yaw(0)},
  {f: 1748, ...lookPose(v(3.4, -1.2, 13.0), v(1.15, -1.75, -0.2))}, {f: 1778, ...lookPose(v(3.1, -1.3, 12.7), v(1.15, -1.8, -0.2))},
  {f: 1804, ...lookPose(v(1.9, -2.0, 11.7), v(1.12, -1.95, 0))}, {f: 1874, ...lookPose(v(0.9, -2.2, 11.3), v(1.12, -2.05, 0))},
  {f: 1908, ...lookPose(v(0.5, -4.6, 11.6), v(1.05, -4.1, 0))}, {f: 2040, ...lookPose(v(1.8, -4.9, 11.3), v(1.05, -4.2, 0))},
];
const spline = (keys: Key[]) => {
  for (let i = 1; i < keys.length; i++) if (keys[i].q.dot(keys[i - 1].q) < 0) { const q = keys[i].q; q.set(-q.x, -q.y, -q.z, -q.w); }
  const x = keys.map((k) => k.f), pp = (["x", "y", "z"] as const).map((a) => pchip(x, keys.map((k) => k.p[a]))), qq = (["x", "y", "z", "w"] as const).map((a) => pchip(x, keys.map((k) => k.q[a])));
  return (f: number) => ({fov: FOV, p: v(pp[0](f), pp[1](f), pp[2](f)), q: new THREE.Quaternion(qq[0](f), qq[1](f), qq[2](f), qq[3](f)).normalize()});
};
const act2Cam = spline(A2);

// ---------- Mer-Nel's: four framings of the ganache, then the storefront ----------
const CAKE: [number, number, number, number][] = [[0, 0, 1, 1], [0.02, 0.56, 0.4, 0.94], [0.18, 0.12, 0.76, 0.7], [0.46, 0.44, 0.96, 0.94]];
const recede = pchip([4482, 4500, 4722, 4770], [1.05, 1.01, 0.97, 0.5]), dim = pchip([4722, 4764], [1, 0]);
const finalePlanes = (f: number): Plane[] => {
  if (f < 4482) { const i = Math.floor((f - 4434) / 12); return [{id: `cake-${i + 1}`, tex: "cake", w: 2.25, h: 4, pos: v(0, 0, 0), quat: yaw(0), crop: CAKE[i]}]; }
  return [{id: "store", tex: "store", w: W, h: W, pos: v(0, 0.1, 0), quat: yaw(0), crop: [0.145, 0, 0.8117, 1], dim: dim(f)}];
};
const finaleCam = (f: number) => ({fov: FOV, q: yaw(0), p: v(0, 0, f < 4482 ? full * (0.985 - 0.0025 * ((f - 4434) % 12)) : dockDistance(W, W, FOV, recede(f), 2))});

export const sceneAt = (f: number) => f < 2040 ? {planes: act2Planes(f), cam: act2Cam(f)} : f >= 4434 ? {planes: finalePlanes(f), cam: finaleCam(f)} : {planes: planesAt(f), cam: cameraAt(f)};
export const ACT2 = {from: 676, to: 2040, camera: act2Cam, planes: act2Planes};

/** Frame-indexed stills for everything that moves: source frame = in + (film frame - start) * fps / 60. */
export const SEQ: Record<string, {start: number; count: number; fps: number; index?: (f: number) => number}> = {
  kp: {start: 3176, count: 90, fps: 60}, pulo: {start: 3590, count: 100, fps: 60},
  c1: {start: 676, count: 176, fps: 80000 / 3361}, c2: {start: 1118, count: 240, fps: 24}, bc: {start: 3752, count: 24, fps: 24},
  store: {start: 4482, count: 145, fps: 24}, doom: {start: 1690, count: 420, fps: 60}, ww: {start: 1690, count: 150, fps: 2304 / 97},
  // Four different moments of the pour, 12 film frames each at the clip's own 30 fps.
  cake: {start: 4434, count: 30, fps: 30, index: (f) => [0, 24, 8, 16][Math.floor((f - 4434) / 12)] + Math.floor(((f - 4434) % 12) / 2)},
};
