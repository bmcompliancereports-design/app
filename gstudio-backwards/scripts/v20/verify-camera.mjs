// The second half, checked from its own geometry: captions against the voice, the G against its viewpoint, cameras against jumps and collisions.
import * as THREE from "three";
import {writeFileSync} from "node:fs";
import {CUTS, VO, BREATH} from "../../src/v20/grid.ts";
import {CARDS, LAND, needsAt, onePlanes} from "../../src/v20/needs.ts";
const W = 1080, H = 1920, bad = [];
const project = (cam, p) => { const c = new THREE.PerspectiveCamera(cam.fov, W / H, 0.1, 80); c.position.copy(cam.p); c.quaternion.copy(cam.q); c.updateMatrixWorld(true); const v = p.clone().project(c); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; };
// 1. From the one viewpoint, every work must sit on a regular grid, whatever its depth.
const at = needsAt(Math.ceil(LAND)), ps = onePlanes(Math.ceil(LAND)); let worst = 0;
const px = CARDS.map((c, i) => [c, project(at.cam, ps[i].pos)]), [c0, o] = px[0], ref = px.find(([c]) => c.x !== c0.x && c.y !== c0.y), sx = (ref[1][0] - o[0]) / (ref[0].x - c0.x), sy = (ref[1][1] - o[1]) / (ref[0].y - c0.y);
for (const [c, [x, y]] of px) worst = Math.max(worst, Math.abs(x - o[0] - (c.x - c0.x) * sx), Math.abs(y - o[1] - (c.y - c0.y) * sy));
if (worst > 0.5) bad.push(`G is off by ${worst}px`);
// 2. Every word on screen must start inside its recording and be readable for at least 14 frames before its scene ends.
const words = new Map(), ends = [CUTS.start, CUTS.escape, CUTS.sea, CUTS.kitchen, CUTS.queue, CUTS.problems, CUTS.experiences, CUTS.question, BREATH[0]];
for (let f = CUTS.planes; f < BREATH[0]; f++) for (const p of needsAt(f).planes) if (p.label) for (const w of p.label.words) words.set(`${w.text}@${w.at.toFixed(1)}`, {text: w.text, at: w.at, out: p.label.out ?? Infinity});
const last = VO.F.from + VO.F.out * 60; let tightest = 999;
for (const w of words.values()) { const end = Math.min(w.out, ends.find((e) => e > w.at + 1)), hold = end - w.at; tightest = Math.min(tightest, hold); if (hold < 14) bad.push(`"${w.text}" is up for ${hold.toFixed(0)} frames`); if (w.at > last) bad.push(`"${w.text}" is after the voice`); }
// 3. No camera may jump inside a scene, or pass through a work.
const cuts = new Set(ends); let jump = {d: 0, f: 0}; const through = [];
for (let f = CUTS.planes + 1; f < BREATH[0] - 1; f++) {
  if (cuts.has(f) || cuts.has(f + 1) || cuts.has(f - 1)) continue; const a = needsAt(f - 1), b = needsAt(f), c = needsAt(f + 1), d = a.cam.p.clone().add(c.cam.p).sub(b.cam.p.clone().multiplyScalar(2)).length(); if (d > jump.d) jump = {d: +d.toFixed(4), f};
  for (const p of b.planes) { if (p.label || p.transparent || /bloom/.test(p.id)) continue; const i = p.quat.clone().invert(), u = b.cam.p.clone().sub(p.pos).applyQuaternion(i), v = c.cam.p.clone().sub(p.pos).applyQuaternion(i); if (u.z * v.z < 0 && Math.abs(u.x) < p.w * 0.6 && Math.abs(u.y) < p.h * 0.6) through.push(`${f}:${p.id}`); }
}
if (jump.d > 0.08) bad.push(`camera jumps ${jump.d} at ${jump.f}`); if (through.length) bad.push(`camera passes through ${through}`);
const r = {pass: !bad.length, problems: bad, gridErrorPx: +worst.toFixed(4), works: CARDS.length, words: words.size, shortestWordFrames: +tightest.toFixed(1), largestCameraStep: jump, flyThrough: through};
writeFileSync(new URL("../../qc/v20-camera.json", import.meta.url), JSON.stringify(r, null, 1) + "\n"); console.log(r); if (!r.pass) process.exit(1);
