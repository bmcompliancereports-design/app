// Camera checks: docking coverage from projected corners, and position, orientation, velocity and turn-rate continuity at every boundary.
import * as THREE from "three";
import {writeFileSync} from "node:fs";
import {ACT2, BOUNDARIES, DOCKS, VIEW, WORLD, cameraAt, dockDistance, planesAt} from "../../src/v20/path.ts";
const project = (f, id) => {
  const c = cameraAt(f), cam = new THREE.PerspectiveCamera(c.fov, VIEW.aspect, 0.1, 80);
  cam.position.copy(c.p); cam.quaternion.copy(c.q); cam.updateMatrixWorld(true);
  const p = planesAt(f).find((x) => x.id === id);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new THREE.Vector3(x * p.w / 2, y * p.h / 2, 0).applyQuaternion(p.quat).add(p.pos).project(cam));
};
const docks = DOCKS.map((d) => {
  const c = project(d.to, d.plane), xs = c.map((v) => v.x), ys = c.map((v) => v.y);
  const w = Math.max(...xs) - Math.min(...xs), keystone = Math.abs((c[1].y - c[0].y)) + Math.abs(c[2].x - c[1].x);
  const all = [d.from, d.to].flatMap((f) => project(f, d.plane)), inside = all.every((v) => Math.abs(v.x) <= 1.002 && Math.abs(v.y) <= 1.002);
  return {...d, measuredFill: +(w / 2).toFixed(4), keystoneNDC: +keystone.toFixed(5), ndc: {x: [Math.min(...xs), Math.max(...xs)].map((n) => +n.toFixed(3)), y: [Math.min(...ys), Math.max(...ys)].map((n) => +n.toFixed(3))}, bottomPx: Math.round((1 - Math.min(...ys)) / 2 * 1920), inside, pass: inside && Math.abs(w / 2 - d.fill) < 0.02 && keystone < 0.03};
});
const e = 1e-3, vel = (f, s) => cameraAt(f + s * e).p.clone().sub(cameraAt(f).p).divideScalar(s * e);
const ang = (f, s) => { const a = cameraAt(f).q, b = cameraAt(f + s * e).q, d = b.clone().multiply(a.clone().invert()); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w); return new THREE.Vector3(d.x, d.y, d.z).multiplyScalar(2 / (s * e)); };
const boundaries = BOUNDARIES.map((f) => ({frame: f, velocityJump: +vel(f, -1).distanceTo(vel(f, 1)).toExponential(2), angularJump: +ang(f, -1).distanceTo(ang(f, 1)).toExponential(2), speed: +vel(f, 1).length().toFixed(4), pass: vel(f, -1).distanceTo(vel(f, 1)) < 1e-3 && ang(f, -1).distanceTo(ang(f, 1)) < 1e-3}));
let worst = {v: 0, a: 0, f: 0}, fast = {turnDeg: 0, f: 0};
for (let f = WORLD.from + 1; f < WORLD.to; f++) {
  const v = vel(f, -1).distanceTo(vel(f, 1)), a = ang(f, -1).distanceTo(ang(f, 1)); if (v > worst.v) worst = {v, a, f};
  const t = THREE.MathUtils.radToDeg(ang(f, 1).length()); if (t > fast.turnDeg) fast = {turnDeg: t, f};
}
// No two works may pass through each other: test every edge of one plane against the face of the other.
const crossings = [];
for (let f = WORLD.from; f <= WORLD.to; f++) {
  const ps = planesAt(f).map((p) => { const i = p.quat.clone().invert(); return {...p, i, c: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new THREE.Vector3(x * p.w / 2, y * p.h / 2, 0).applyQuaternion(p.quat).add(p.pos))}; });
  for (const a of ps) for (const b of ps) if (a !== b && a.pos.distanceTo(b.pos) < 3.8 && !a.id.startsWith(`${b.id}-`) && !b.id.startsWith(`${a.id}-`)) for (let k = 0; k < 4; k++) {
    const u = a.c[k].clone().sub(b.pos).applyQuaternion(b.i), v = a.c[(k + 1) % 4].clone().sub(b.pos).applyQuaternion(b.i);
    if (u.z * v.z < -1e-9) { const h = u.lerp(v, u.z / (u.z - v.z)); if (Math.abs(h.x) < b.w / 2 && Math.abs(h.y) < b.h / 2) crossings.push(`${f}:${a.id}/${b.id}`); }
  }
}
// Acts II-III: same smoothness, crossing and fly-through rules.
const act2 = {worstVelocityJump: 0, worstTurnJump: 0, crossings: []};
for (let f = ACT2.from + 1; f < ACT2.to; f++) {
  const C = ACT2.camera, V = (s) => C(f + s * e).p.sub(C(f).p).divideScalar(s * e), T = (s) => { const d = C(f + s * e).q.multiply(C(f).q.invert()); return new THREE.Vector3(d.x, d.y, d.z).multiplyScalar(2 / (s * e)); };
  act2.worstVelocityJump = Math.max(act2.worstVelocityJump, V(-1).distanceTo(V(1))); act2.worstTurnJump = Math.max(act2.worstTurnJump, T(-1).distanceTo(T(1)));
  const ps = ACT2.planes(f).map((p) => ({...p, i: p.quat.clone().invert(), c: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => new THREE.Vector3(x * p.w / 2, y * p.h / 2, 0).applyQuaternion(p.quat).add(p.pos))}));
  for (const a of ps) for (const b of ps) if (a !== b && !a.id.startsWith(b.id) && !b.id.startsWith(a.id)) for (let k = 0; k < 4; k++) { const u = a.c[k].clone().sub(b.pos).applyQuaternion(b.i), w = a.c[(k + 1) % 4].clone().sub(b.pos).applyQuaternion(b.i); if (u.z * w.z < -1e-9) { const h = u.lerp(w, u.z / (u.z - w.z)); if (Math.abs(h.x) < b.w / 2 && Math.abs(h.y) < b.h / 2) act2.crossings.push(`${f}:${a.id}/${b.id}`); } }
}
act2.pass = act2.worstVelocityJump < 1e-3 && act2.worstTurnJump < 1e-3 && !act2.crossings.length;
// The camera may never pass through a work.
const flyThrough = [];
for (let f = WORLD.from; f < WORLD.to; f++) { const a = cameraAt(f).p, b = cameraAt(f + 1).p; for (const p of planesAt(f)) { const i = p.quat.clone().invert(), u = a.clone().sub(p.pos).applyQuaternion(i), v = b.clone().sub(p.pos).applyQuaternion(i); if (u.z * v.z < 0 && Math.abs(u.x) < p.w * 0.6 && Math.abs(u.y) < p.h * 0.6) flyThrough.push(`${f}:${p.id}`); } }
const r = {act2: {...act2, crossings: act2.crossings.length}, flyThrough, planeCrossings: crossings.length, pass: act2.pass && !crossings.length && !flyThrough.length && docks.every((d) => d.pass) && boundaries.every((b) => b.pass), dockDistanceAt92: dockDistance(3.2, 1.8, 42, 0.92), worstVelocityJumpAnyFrame: worst, fastestTurnDegPerFrame: fast, docks, boundaries};
writeFileSync(new URL("../../qc/v20-camera.json", import.meta.url), JSON.stringify(r, null, 1) + "\n");
console.log([...new Set(crossings.map((c) => c.split(':')[1]))], crossings[0], crossings.at(-1));
console.log('act2', act2.worstVelocityJump, act2.worstTurnJump, act2.crossings.length, act2.crossings.slice(0, 3));
console.log("pass", r.pass, "crossings", crossings.length, crossings.slice(0, 3), "flythrough", flyThrough, "d92", r.dockDistanceAt92.toFixed(3), JSON.stringify({worst, fast}));
console.table(docks.map(({name, fill, measuredFill, keystoneNDC, bottomPx, inside, pass}) => ({name, fill, measuredFill, keystoneNDC, bottomPx, inside, pass}))); console.table(boundaries);
