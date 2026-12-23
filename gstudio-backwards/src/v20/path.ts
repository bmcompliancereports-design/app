// One world, one camera path. Pure maths, shared by the renderer and by scripts/v20/verify-camera.mjs.
import * as THREE from "three";
import {CUTS, on} from "./grid.ts";

export const VIEW = {width: 1080, height: 1920, aspect: 1080 / 1920};
const rad = THREE.MathUtils.degToRad;

/** d = W / (2 * aspect * fill * tan(vFOV / 2)); the height constraint wins when the plane is tall. */
export const dockDistance = (w: number, h: number, fovDeg: number, fill: number, fillY = 0.9) => {
  const t = Math.tan(rad(fovDeg) / 2);
  return Math.max(w / (2 * VIEW.aspect * fill * t), h / (2 * fillY * t));
};

export type Plane = {id: string; tex: string; w: number; h: number; pos: THREE.Vector3; quat: THREE.Quaternion; keepLit?: boolean; transparent?: boolean; order?: number; crop?: [number, number, number, number]; dim?: number; shade?: number; lift?: number};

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
export const LIFTED = ["AtelierBook", "MemberCircle", "Jukebox", "KP-Quest", "Ang-Saligan", "Project-GABAY", "Project-BANTAY", "Villa-Solara-StayDirect", "Pulo-Sereno", "BatchCraft", "LaundryLane", "info"];
const IDLE = 0.4;
/** Holds during which a work opens, then closes flat so the approved cover is seen whole before the camera leaves. */
const OPENINGS: Record<string, [number, number]> = {"ring-AtelierBook": [on(3052), 3092], "ring-MemberCircle": [on(3124), 3164], "ring-Jukebox": [on(3274), 3314], "ring-KP-Quest": [on(3348), 3392], "cas-Villa-Solara-StayDirect": [on(3447), 3508], "cas-Pulo-Sereno": [on(3536), 3586],
  "drum-Project-GABAY": [on(3830), 3853], "drum-Project-BANTAY": [on(3872), 3886], "drum-Ang-Saligan": [on(3906), 3936], "info": [on(2090), 2222], "op-BatchCraft": [on(4070), 4122], "op-LaundryLane": [on(4152), 4190]};
/** How far the type travels and which way the cover tips. Dark ink stays over its own cover, because it would vanish against the black room. */
const POSE: Record<string, {far: number; pitch: number; yaw: number}> = {
  "ring-AtelierBook": {far: 1.15, pitch: -13, yaw: 23}, "ring-MemberCircle": {far: 2.0, pitch: -25, yaw: 13}, "ring-Jukebox": {far: 2.0, pitch: -25, yaw: 13}, "ring-KP-Quest": {far: 2.0, pitch: -25, yaw: 13},
  "cas-Villa-Solara-StayDirect": {far: 1.9, pitch: 24, yaw: 12}, "cas-Pulo-Sereno": {far: 1.1, pitch: -13, yaw: 24},
  "drum-Project-GABAY": {far: 0.9, pitch: -10, yaw: 20}, "drum-Project-BANTAY": {far: 1.7, pitch: -24, yaw: 12}, "drum-Ang-Saligan": {far: 0.9, pitch: -10, yaw: 20},
  "info": {far: 1.5, pitch: 0, yaw: 0}, "op-BatchCraft": {far: 1.9, pitch: 24, yaw: 12}, "op-LaundryLane": {far: 1.1, pitch: -13, yaw: 24},
};
const opening = Object.fromEntries(Object.entries(OPENINGS).map(([id, [a, b]]) => {
  const k = [a - 22, a + 4, a + 4 + (b - a) * 0.22, b - 9, b, b + 18];
  return [id, {lift: pchip(k, [IDLE, POSE[id].far, POSE[id].far * 0.95, 0, 0, IDLE]), turn: pchip(k, [0, 1, 0.96, 0, 0, 0])}];
}));
const lift = (planes: Plane[], frame: number): Plane[] => planes.flatMap((p) => {
  if (!LIFTED.includes(p.tex)) return [p];
  const o = opening[p.id], z = o ? o.lift(frame) : p.lift ?? IDLE, k = o ? o.turn(frame) : 0;
  const quat = p.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(o ? POSE[p.id].pitch : 0) * k, rad(o ? POSE[p.id].yaw : 0) * k, 0, "YXZ")));
  return [
    {...p, quat, tex: `${p.tex}-base`},
    {...p, id: `${p.id}-type`, quat, tex: `${p.tex}-type`, pos: new THREE.Vector3(0, 0, 0.006 + z).applyQuaternion(quat).add(p.pos), transparent: true, order: 3},
  ];
});

// ---------- elliptical gallery (REF_05) ----------
const RING = {rx: 4.5, rz: 4.3, tilt: rad(27)};
const RING_IDS = ["AtelierBook", "MemberCircle", "kp", "Jukebox", "KP-Quest", "Ang-Saligan", "Project-GABAY", "Project-BANTAY"];
const ringTurn = pchip([2960, on(3052), 3095, on(3124), 3167, on(3196), 3245, on(3274), 3317, on(3348), 3427, 3480], [-1.3, 0, 0.012, 1, 1.012, 2, 2.012, 3, 3.012, 4, 4.03, 4.35]);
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
export const bqOpen = pchip([3676, on(3706), 3716, 3738], [0, 1, 1.04, 0]);
const buildQuotePlanes = (o: number, pos = BQ_POS, tag = "bq"): Plane[] => {
  const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(BQ_Q).add(pos);
  const hx = (690 + 1672) / 2 / 1672 - 0.5, hw = (982 / 1672) * W;
  return [
    {id: `${tag}-base`, tex: "bq-base", w: W, h: H, pos: at(0, 0, 0), quat: BQ_Q.clone(), order: 1},
    {id: `${tag}-house`, tex: "bq-house", w: hw, h: H, pos: at(hx * W, 0, 0.004 + 1.15 * o), quat: BQ_Q.clone(), order: 2},
    {id: `${tag}-type`, tex: "bq-type", w: W, h: H, pos: at(0, 0, 0.008 + 2.3 * o), quat: BQ_Q.clone(), transparent: true, order: 3},
  ];
};

// ---------- BatchCraft in motion (Clip 09, 1078 x 606) ----------
const BC_POS = new THREE.Vector3(-0.7, 2.6, -1.6).applyQuaternion(BQ_Q).add(BQ_POS), BC_H = (W * 606) / 1078;
const BC_Q = BQ_Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(-14), 0)));

const local = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyQuaternion(BQ_Q).add(BQ_POS);
const turned = (deg: number) => BQ_Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rad(deg), 0)));

// ---------- LaundryLane in motion ----------
const LL_POS = local(3.1, 3.7, -2.6), LL_Q = turned(9);

// ---------- cylindrical gallery of public work ----------
const DRUM = {R: 5, step: 0.733, c: local(3.4, 8.8, -10)};
const DRUM_WORKS = [{tex: "Project-GABAY", w: W, h: H}, {tex: "Project-BANTAY", w: W, h: H}, {tex: "Ang-Saligan", w: W, h: H}, {tex: "KP-Quest", w: W, h: H}, {tex: "flow", w: 1.55, h: 2.07}, {tex: "info", w: 1.6, h: 2.04}];
const drumTurn = pchip([3790, on(3830), 3853, on(3872), 3886, on(3906), 3936, 3975], [-1.2, 0, 0.01, 1, 1.01, 2, 2.01, 2.5]);
const drumPlanes = (f: number): Plane[] => DRUM_WORKS.map(({tex, w, h}, i) => {
  let k = i - drumTurn(f); k = ((((k + 3) % 6) + 6) % 6) - 3; const a = k * DRUM.step, q = BQ_Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)));
  return {id: `drum-${tex}`, tex, w, h, pos: new THREE.Vector3(0, k * -0.5, DRUM.R).applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0))).applyQuaternion(BQ_Q).add(DRUM.c), quat: q};
});

// ---------- BuildQuote again, the long look ----------
const BQ2_POS = local(3.4, 14.9, -6);
export const bq2Open = pchip([3938, on(3968), 4010, 4040], [0, 1, 1.03, 0]);

// ---------- operational cascade and the word ----------
const C2 = local(9.6, 18, -8), OP_IDS = ["BatchCraft", "LaundryLane", "bq-cover", "Project-BANTAY", "KP-Quest"];
export const BACK = {in: on(4220), dot: on(4252), out: 4268, w: 5.3, h: 1.15};
const wordRise = pchip([BACK.in - 4, BACK.in + 10], [0, 1]), hush = pchip([4196, 4226], [0, 1]);
const opPlanes = (f: number): Plane[] => {
  const out: Plane[] = OP_IDS.map((tex, i) => ({id: `op-${tex}`, tex, w: W, h: H, pos: C2.clone().addScaledVector(STEP, i), quat: CQ.clone(), shade: 1 - hush(f) * (i ? 0.74 : 0.3)}));
  const r = wordRise(f);
  if (r > 0) for (const id of f >= BACK.dot ? ["BACKWARDS", "DOT"] : ["BACKWARDS"]) out.push({id, tex: id, w: BACK.w, h: BACK.h * r, crop: [0, 1 - r, 1, 1], pos: C2.clone().addScaledVector(STEP, 0.5).add(new THREE.Vector3(-0.14, 0.68 - (BACK.h * (1 - r)) / 2, 0).applyQuaternion(CQ)), quat: CQ.clone(), transparent: true, order: 4});
  return out;
};

// ---------- Act II-III: the painting becomes one of the works ----------
const full = 2 / Math.tan(rad(FOV) / 2);
const yaw = (d: number, x = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(x), rad(d), 0, "YXZ"));
const wordIn = (a: number) => pchip([on(a) - 8, on(a) + 6], [0, 1]);
const WORDS = [{id: "PATTERNS", at: wordIn(1786), pos: [1.2, -2.1, 0.34]}, {id: "STRUCTURE", at: wordIn(1894), pos: [1.2, -4.4, 0.2]}] as const;
export const WORD_W = 4.05, WORD_H = 0.9;
/** Everything before the gallery is laid out near its own origin, then moved so the corridor ends at the gallery door. */
const HALL_X = 14.4, SHIFT = new THREE.Vector3(-HALL_X, 1.6, 41);
const INFO_POS = new THREE.Vector3(6.4, -4.7, 0.9), INFO_Q = yaw(-6), FLOW_POS = new THREE.Vector3(10.5, -6.2, -1.3), FLOW_Q = yaw(-18, -6);
const nextRoom = pchip([2206, 2248], [0, 1]);
const HALL: {tex: string; w: number; h: number; crop?: [number, number, number, number]}[] = [{tex: "Project-GABAY", w: 2.75, h: 1.547}, {tex: "Project-BANTAY", w: 2.75, h: 1.547}, {tex: "info", w: 1.8, h: 2.3}, {tex: "Ang-Saligan", w: 2.75, h: 1.547}, {tex: "flow", w: 1.8, h: 2.4}, {tex: "KP-Quest", w: 2.75, h: 1.547}];
const act2Planes = (f: number): Plane[] => {
  const out: Plane[] = [{id: "painting", tex: f < CUTS.painterBack ? "c1" : "c2", w: 2.25, h: 4, pos: new THREE.Vector3(), quat: yaw(0)}];
  if (f < 1680) { out[0].pos.add(SHIFT); return out; }
  out.push({id: "doom", tex: "doom", w: 2.25, h: 4, pos: new THREE.Vector3(2.75, 0.45, -1.3), quat: yaw(-14)});
  out.push(...lift([{id: "saligan", tex: "Ang-Saligan", w: W, h: H, pos: new THREE.Vector3(0.45, -3.42, 0.75), quat: yaw(12)}], f));
  out.push({id: "ww", tex: "ww", w: W, h: H, pos: new THREE.Vector3(2.3, -5.5, -0.5), quat: yaw(-10)});
  for (const w of WORDS) { const r = w.at(f); if (r > 0) out.push({id: w.id, tex: w.id, w: WORD_W, h: WORD_H * r, crop: [0, 1 - r, 1, 1], pos: new THREE.Vector3(0, (-WORD_H * (1 - r)) / 2, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), rad(8)).add(new THREE.Vector3(...w.pos)), quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rad(8)), transparent: true, order: 2}); }
  out.push({id: "vision", tex: "c6", w: 1.95, h: 1.18, crop: [0.012, 0.337, 0.988, 0.669], pos: new THREE.Vector3(-0.32, -5.5, -0.2), quat: yaw(9)});
  if (f >= 1960) {
    out.push(...lift([{id: "info", tex: "info", w: 2.7, h: 3.45, pos: INFO_POS.clone(), quat: INFO_Q.clone()}], f));
    const up = nextRoom(f);
    out.push({id: "flow", tex: "flow", w: 2.9, h: 3.87, pos: FLOW_POS.clone(), quat: FLOW_Q.clone(), shade: up});
    out.push(...lift(HALL.map(({tex, w, h, crop}, i) => ({id: `hall-${tex}`, tex, w, h, crop, lift: tex === "Ang-Saligan" || tex === "Project-GABAY" ? 0.1 : 0.42, shade: up, pos: new THREE.Vector3(HALL_X + (i % 2 ? 1.32 : -1.32), -5.4 + (i % 2 ? -1.05 : 1.0), -4.6 - 2.4 * i), quat: yaw(i % 2 ? -44 : 44)})), f));
  }
  for (const p of out) p.pos.add(SHIFT);
  return out;
};
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const house = pchip([3730, 3752], [0, 1]);
export const planesAt = (f: number): Plane[] => [
  ...(f < 2830 ? act2Planes(f) : []),
  ...(f >= 2560 && f < 3764 ? lift([...ringPlanes(f), ...cascadePlanes()], f) : []),
  ...(f >= 3560 ? [...buildQuotePlanes(bqOpen(f)), ...[{id: "bc", tex: "bc", w: W, h: BC_H, pos: BC_POS.clone(), quat: BC_Q.clone()}, {id: "ll", tex: "ll", w: W, h: H, pos: LL_POS.clone(), quat: LL_Q.clone()}, ...lift([...drumPlanes(f), ...opPlanes(f)], f), ...buildQuotePlanes(bq2Open(f), BQ2_POS, "bq2")].map((p) => ({...p, shade: (p.shade ?? 1) * house(f)}))] : []),
];

// ---------- camera ----------
type Key = {fov?: number; f: number; p: THREE.Vector3; q: THREE.Quaternion; label?: string};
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
const bq = (x: number, y: number, z: number, T: [number, number, number] = [0.05, 0.1, 1.1], at = BQ_POS) => {
  const p = new THREE.Vector3(x, y, z).applyQuaternion(BQ_Q).add(at), t = new THREE.Vector3(...T).applyQuaternion(BQ_Q).add(at);
  return lookPose(p, t);
};
const op = (i: number, fill: number, up = 0) => dockPose(C2.clone().addScaledVector(STEP, i), CQ, W, H, fill, up);
const drumFront = (fill: number) => dockPose(new THREE.Vector3(0, 0, DRUM.R).applyQuaternion(BQ_Q).add(DRUM.c), BQ_Q, W, H, fill, 0.15);
const cascadeView = lookPose(new THREE.Vector3(3.3, 6.5, 7.4), C0.clone().addScaledVector(STEP, 1.1));

const infoAt = (x: number, y: number, z: number) => lookPose(v(x, y, z).applyQuaternion(INFO_Q).add(INFO_POS), v(0.12, 0.05, 0.4).applyQuaternion(INFO_Q).add(INFO_POS));
const flowAt = (x: number, y: number, z: number, tx: number, ty: number) => lookPose(v(x, y, z).applyQuaternion(FLOW_Q).add(FLOW_POS), v(tx, ty, 0).applyQuaternion(FLOW_Q).add(FLOW_POS));
const A2: Key[] = [
  {f: CUTS.painter, p: v(0, 0, full * 0.99), q: yaw(0)}, {f: CUTS.painterBack, p: v(0, 0, full * 0.965), q: yaw(0)}, {f: 1684, p: v(0, 0, full * 0.965), q: yaw(0)},
  {f: 1748, ...lookPose(v(3.4, -1.2, 13.0), v(1.15, -1.75, -0.2))}, {f: 1778, ...lookPose(v(3.1, -1.3, 12.7), v(1.15, -1.8, -0.2))},
  {f: 1804, ...lookPose(v(1.9, -2.0, 11.7), v(1.12, -1.95, 0))}, {f: 1874, ...lookPose(v(0.9, -2.2, 11.3), v(1.12, -2.05, 0))},
  {f: 1908, ...lookPose(v(0.5, -4.6, 11.6), v(1.05, -4.1, 0))},   {f: 2024, ...lookPose(v(1.6, -4.9, 11.4), v(1.15, -4.2, 0))},
  {f: on(2076), ...infoAt(-3.3, -1.3, 6.9)}, {f: 2176, ...infoAt(-1.6, -1.9, 6.7)}, {f: 2226, ...dockPose(INFO_POS, INFO_Q, 2.7, 3.45, 0.9)},
  {f: on(2276), ...flowAt(-0.75, 1.0, 5.2, -0.35, 0.95)}, {f: 2370, ...flowAt(0.35, 0.0, 4.9, 0.2, -0.1)}, {f: 2440, ...flowAt(1.7, -0.5, 5.4, 1.2, -0.6)},
  {f: 2500, ...lookPose(v(HALL_X - 0.2, -5.3, 3.4), v(HALL_X, -5.4, -8)), fov: 52}, {f: 2640, ...lookPose(v(HALL_X + 0.22, -5.4, -6.6), v(HALL_X, -5.4, -20)), fov: 52},
  {f: 2790, ...lookPose(v(HALL_X, -5.2, -18.2), v(HALL_X - 0.1, -4.6, -34)), fov: 52},
];

const KEYS: Key[] = [
  ...A2.map((k) => ({...k, p: k.p.clone().add(SHIFT)})),
  {f: 2960, ...ringWide(-1.6)},
  {f: on(3052), ...ringDock(0.88)}, {f: 3092, ...ringDock(0.92)},
  {f: 3107, ...ringDock(0.8)},
  {f: on(3124), ...ringDock(0.88)}, {f: 3164, ...ringDock(0.92)},
  {f: 3179, ...ringDock(0.8)},
  {f: on(3196), ...ringDock(0.94)}, {f: 3242, ...ringDock(0.98)},
  {f: 3257, ...ringDock(0.8)},
  {f: on(3274), ...ringDock(0.88)}, {f: 3314, ...ringDock(0.92)},
  {f: 3329, ...ringDock(0.74)},
  {f: on(3348), ...ringDock(0.86)}, {f: 3392, ...ringDock(0.9)},
  {f: 3424, ...cascadeView},
  {f: on(3447), ...cas(0, 0.88, 0.35)}, {f: 3508, ...cas(0, 0.94, 0.3)},
  {f: on(3536), ...cas(1, 0.88, 0.35)}, {f: 3586, ...cas(1, 0.94, 0.3)},
  {f: on(3611), ...cas(2, 0.97)}, {f: 3668, ...cas(2, 1.0)},
  {f: on(3694), ...bq(-3.5, -4.0, 6.6)}, {f: 3726, ...bq(-2.5, -4.3, 6.6)},
  {f: 3737, ...bq(-1.0, -1.7, 8.9, [-0.25, 0.1, 0.5])},
  {f: 3749, ...dockPose(BQ_POS, BQ_Q, W, H, 0.95)},
  {f: on(3768), ...dockPose(BC_POS, BC_Q, W, BC_H, 0.93)}, {f: 3790, ...dockPose(BC_POS, BC_Q, W, BC_H, 0.98)},
  {f: on(3806), ...dockPose(LL_POS, LL_Q, W, H, 0.95)}, {f: 3819, ...dockPose(LL_POS, LL_Q, W, H, 0.98)},
  {f: on(3838), ...drumFront(0.86)}, {f: 3936, ...drumFront(0.93)},
  {f: on(3964), ...bq(-3.1, -3.7, 7.1, [0.05, 0.1, 1.1], BQ2_POS)}, {f: 4012, ...bq(-0.9, -4.0, 7.7, [0.05, 0.1, 1.1], BQ2_POS)},
  {f: 4036, ...bq(-0.4, -1.4, 8.9, [-0.1, 0.1, 0.4], BQ2_POS)}, {f: 4048, ...dockPose(BQ2_POS, BQ_Q, W, H, 0.95)},
  {f: on(4070), ...op(0, 0.88, 0.35)}, {f: 4122, ...op(0, 0.94, 0.3)}, {f: on(4152), ...op(1, 0.78, 0.35)}, {f: 4190, ...op(1, 0.82, 0.3)},
  {f: on(4222), ...op(0.6, 0.54, 0.1)}, {f: 4268, ...op(0.6, 0.5, 0.05)},
].map((k) => k as Key);
for (let i = 1; i < KEYS.length; i++) if (KEYS[i].q.dot(KEYS[i - 1].q) < 0) { const q = KEYS[i].q; q.set(-q.x, -q.y, -q.z, -q.w); }

const xs = KEYS.map((k) => k.f);
const P = (["x", "y", "z"] as const).map((a) => pchip(xs, KEYS.map((k) => k.p[a])));
const Q = (["x", "y", "z", "w"] as const).map((a) => pchip(xs, KEYS.map((k) => k.q[a])));

const F = pchip(xs, KEYS.map((k) => k.fov ?? FOV));
export const cameraAt = (f: number) => ({
  fov: F(f),
  p: new THREE.Vector3(P[0](f), P[1](f), P[2](f)),
  q: new THREE.Quaternion(Q[0](f), Q[1](f), Q[2](f), Q[3](f)).normalize(),
});

export const DOCKS: Dock[] = [
  {name: "AtelierBook", plane: "ring-AtelierBook", from: 3052, to: 3092, fill: 0.92},
  {name: "MemberCircle", plane: "ring-MemberCircle", from: 3124, to: 3164, fill: 0.92},
  {name: "KP Quest showcase", plane: "ring-kp", from: 3196, to: 3242, fill: 0.98},
  {name: "Jukebox", plane: "ring-Jukebox", from: 3282, to: 3314, fill: 0.92},
  {name: "KP Quest", plane: "ring-KP-Quest", from: 3348, to: 3392, fill: 0.9},
  {name: "Villa Solara", plane: "cas-Villa-Solara-StayDirect", from: 3447, to: 3508, fill: 0.94},
  {name: "Pulo Sereno", plane: "cas-Pulo-Sereno", from: 3536, to: 3586, fill: 0.94},
  {name: "Pulo Sereno showcase", plane: "cas-pulo", from: 3611, to: 3668, fill: 1.0},
  {name: "BuildQuote", plane: "bq-base", from: 3749, to: 3749, fill: 0.95},
  {name: "BatchCraft in motion", plane: "bc", from: 3774, to: 3790, fill: 0.98},
  {name: "LaundryLane in motion", plane: "ll", from: 3806, to: 3819, fill: 0.98},
  {name: "Public work, Saligan", plane: "drum-Ang-Saligan", from: 3936, to: 3936, fill: 0.93},
  {name: "BuildQuote, long look", plane: "bq2-base", from: 4048, to: 4048, fill: 0.95},
  {name: "BatchCraft", plane: "op-BatchCraft", from: 4122, to: 4122, fill: 0.94},
  {name: "LaundryLane", plane: "op-LaundryLane", from: 4190, to: 4190, fill: 0.82},
];
export const BOUNDARIES = [1718, 2040, 2265, 2490, 2790, 3035, 3107, 3179, 3257, 3329, 3427, 3528, 3600, 3684, 3749, 3792, 3822, 3858, 3894, 3941, 4050, 4134, 4220];
export const WORLD = {from: CUTS.painterBack, to: 4268};

// ---------- Mer-Nel's: four framings of the ganache, then the storefront ----------
const CAKE: [number, number, number, number][] = [[0, 0, 1, 1], [0.02, 0.56, 0.4, 0.94], [0.18, 0.12, 0.76, 0.7], [0.46, 0.44, 0.96, 0.94]];
const recede = pchip([4482, 4500, 4722, 4770], [1.05, 1.01, 0.97, 0.5]), dim = pchip([4722, 4764], [1, 0]);
const finalePlanes = (f: number): Plane[] => {
  if (f < 4482) { const i = Math.floor((f - 4434) / 12); return [{id: `cake-${i + 1}`, tex: "cake", w: 2.25, h: 4, pos: v(0, 0, 0), quat: yaw(0), crop: CAKE[i]}]; }
  return [{id: "store", tex: "store", w: W, h: W, pos: v(0, 0.1, 0), quat: yaw(0), crop: [0.145, 0, 0.8117, 1], dim: dim(f)}];
};
const finaleCam = (f: number) => ({fov: FOV, q: yaw(0), p: v(0, 0, f < 4482 ? full * (0.985 - 0.0025 * ((f - 4434) % 12)) : dockDistance(W, W, FOV, recede(f), 2))});

// ---------- Act I: the laptop. Each shot moves back from the screen, never toward it. ----------
const SHOTS = [
  {from: 0, to: CUTS.man, tex: "c4", z: [0.68, 0.88], y: 0.1}, {from: CUTS.man, to: CUTS.words, tex: "c7", z: [0.88, 0.97], y: 0.02},
  {from: CUTS.words, to: CUTS.back, tex: "c5", z: [0.86, 0.97], y: 0.02}, {from: CUTS.back, to: CUTS.painter, tex: "c4", z: [0.72, 0.97], y: 0.08},
] as const;
const opening1 = (f: number) => {
  const s = SHOTS.find((x) => f < x.to)!, m = pchip([s.from, s.to], [s.z[0], s.z[1]])(f), y = pchip([s.from, s.to], [s.y, 0])(f);
  return {planes: [{id: `laptop-${s.tex}`, tex: s.tex, w: 2.25, h: 4, pos: v(0, 0, 0), quat: yaw(0)}] as Plane[], cam: {fov: FOV, p: v(0, y, full * m), q: yaw(0)}};
};

// ---------- the breath, then one clean cut line drawn across the dark ----------
const SLICE = pchip([4296, on(4320, 1), on(4377, 1), on(4406, 1), 4434], [0, 0.08, 0.42, 0.7, 1]);
const breath = (f: number) => {
  const k = f < 4296 ? 0 : SLICE(f), w = 2.25 * k;
  return {planes: (k > 0.002 ? [{id: "slice", tex: "WHITE", w, h: 0.0075, pos: v(-1.125 + w / 2, 0.02, 0), quat: yaw(0)}] : []) as Plane[], cam: {fov: FOV, p: v(0, 0, full), q: yaw(0)}};
};

export const sceneAt = (f: number) => f < CUTS.painter ? opening1(f) : f >= 4434 ? {planes: f < 4770 ? finalePlanes(f) : [], cam: finaleCam(f)} : f >= 4268 ? breath(f) : {planes: planesAt(f), cam: cameraAt(f)};

/** Camera landings that the score answers with a hit. */
export const LANDINGS = [...[3052, 3124, 3196, 3274, 3348, 3447, 3536, 3611, 3706, 3768, 3806, 3830, 3872, 3906, 3968, 4070, 4152].map((f) => on(f)), on(1786), on(1894), on(2076), on(2272)];

/** Frame-indexed stills for everything that moves: source frame = in + (film frame - start) * fps / 60. */
export const SEQ: Record<string, {start: number; count: number; fps: number; index?: (f: number) => number}> = {
  kp: {start: 3176, count: 90, fps: 60}, pulo: {start: 3590, count: 100, fps: 60},
  c1: {start: CUTS.painter, count: 176, fps: 80000 / 3361}, c2: {start: CUTS.painterBack, count: 240, fps: 24}, bc: {start: 3752, count: 24, fps: 24},
  store: {start: 4482, count: 145, fps: 24}, doom: {start: 1690, count: 420, fps: 60}, ww: {start: 1690, count: 150, fps: 2304 / 97},
  c4: {start: 0, count: 914, fps: 60, index: (f) => (f < CUTS.man ? f : Math.min(766, 474 + f - CUTS.back))}, c5: {start: CUTS.words, count: 294, fps: 60, index: (f) => 126 + f - CUTS.words},
  c6: {start: 1800, count: 161, fps: 60}, c7: {start: CUTS.man, count: 197, fps: 60, index: (f) => Math.max(0, f - CUTS.man - 34)}, ll: {start: 3792, count: 40, fps: 30},
  // Four different moments of the pour, 12 film frames each at the clip's own 30 fps.
  cake: {start: 4434, count: 30, fps: 30, index: (f) => [0, 24, 8, 16][Math.floor((f - 4434) / 12)] + Math.floor(((f - 4434) % 12) / 2)},
};
