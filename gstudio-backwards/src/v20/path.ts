// One world, one camera path. Pure maths, shared by the renderer and by scripts/v20/verify-camera.mjs.
import * as THREE from "three";

export const VIEW = {width: 1080, height: 1920, aspect: 1080 / 1920};
const rad = THREE.MathUtils.degToRad;

/** d = W / (2 * aspect * fill * tan(vFOV / 2)); the height constraint wins when the plane is tall. */
export const dockDistance = (w: number, h: number, fovDeg: number, fill: number, fillY = 0.9) => {
  const t = Math.tan(rad(fovDeg) / 2);
  return Math.max(w / (2 * VIEW.aspect * fill * t), h / (2 * fillY * t));
};

export type Plane = {id: string; tex: string; w: number; h: number; pos: THREE.Vector3; quat: THREE.Quaternion; keepLit?: boolean; transparent?: boolean; order?: number};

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

export const planesAt = (frame: number): Plane[] => [...ringPlanes(frame), ...cascadePlanes(), ...buildQuotePlanes(frame)];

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
];
export const BOUNDARIES = [3107, 3179, 3257, 3329, 3427, 3528, 3600, 3684];
export const WORLD = {from: 2960, to: 3749};
/** Frame-indexed stills for the moving websites. */
export const SEQ = {kp: {start: 3176, count: 90}, pulo: {start: 3590, count: 100}};
