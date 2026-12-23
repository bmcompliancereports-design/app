// Original score, synthesised from scratch. 128 BPM, downbeat locked to the "slice" cut (ANCHOR).
// Every step is placed from its absolute time, so rounding never accumulates.
import {mkdirSync, writeFileSync} from "node:fs";
import {ANCHOR, BEAT, BREATH, CUTS, END, LOCKUP, on, STORE} from "../../src/v20/grid.ts";
import {HITS} from "../../src/v20/scene.ts";
const SR = 48000, SPF = 800, N = END * SPF, TAU = Math.PI * 2;
let seed = 2128;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
const db = (v) => 10 ** (v / 20);
const buf = (n) => [new Float32Array(n), new Float32Array(n)];
const add = (dst, src, at, g = 1, pan = 0) => {
  const l = g * Math.min(1, 1 - pan), r = g * Math.min(1, 1 + pan), n = Math.min(src.length, dst[0].length - at);
  for (let i = 0; i < n; i++) { dst[0][at + i] += src[i] * l; dst[1][at + i] += src[i] * r; }
};
const make = (sec, fn) => { const a = new Float32Array(Math.round(sec * SR)); for (let i = 0; i < a.length; i++) a[i] = fn(i / SR, i); return a; };
const lp = (a, hz) => { const k = 1 - Math.exp((-TAU * hz) / SR); let y = 0; return a.map((v) => (y += k * (v - y))); };
const hp = (a, hz) => { const low = lp(a, hz); return a.map((v, i) => v - low[i]); };
const noise = (sec) => make(sec, rnd);
/** Peak-normalise, remove DC, 3 ms attack, 25 ms release. */
const finish = (a, peak = 0.9) => {
  const mean = a.reduce((s, v) => s + v, 0) / a.length; let mx = 1e-9;
  for (let i = 0; i < a.length; i++) { a[i] = (a[i] - mean) * Math.min(1, i / 144, (a.length - 1 - i) / 1200); mx = Math.max(mx, Math.abs(a[i])); }
  return a.map((v) => (v / mx) * peak);
};
const wav = (file, ch) => {
  const n = ch[0].length, b = Buffer.alloc(44 + n * 6);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 6, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 6, 28); b.writeUInt16LE(6, 32); b.writeUInt16LE(24, 34); b.write("data", 36); b.writeUInt32LE(n * 6, 40);
  for (let i = 0, o = 44; i < n; i++) for (const c of [0, 1]) { b.writeIntLE(Math.max(-8388608, Math.min(8388607, Math.round(ch[c][i] * 8388607))), o, 3); o += 3; }
  writeFileSync(file, b);
};


// ---- instruments
const kick = finish(make(0.34, (t) => Math.sin(TAU * (47 * t + 5.6 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 11) + rnd() * 0.12 * Math.exp(-t * 320)));
const clap = finish(hp(lp(make(0.24, (t) => rnd() * (Math.exp(-t * 26) * 0.7 + [0, 0.011, 0.023].reduce((v, d) => v + (t >= d ? Math.exp(-(t - d) * 230) : 0), 0))), 6500), 850));
const hat = finish(hp(make(0.055, (t) => rnd() * Math.exp(-t * 95)), 7200)), open = finish(hp(make(0.2, (t) => rnd() * Math.exp(-t * 19)), 6400));
const wood = finish(make(0.12, (t) => (Math.sin(TAU * 610 * t) + 0.4 * Math.sin(TAU * 1490 * t)) * Math.exp(-t * 48)));
const land = finish(make(0.7, (t) => Math.sin(TAU * (52 * t + 4 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 6) + 0.16 * (Math.sin(TAU * 1174.7 * t) + 0.5 * Math.sin(TAU * 1762 * t)) * Math.exp(-t * 11)));
const bass = (hz) => finish(lp(make(0.26, (t) => { let v = 0; for (let k = 1; k < 7; k++) v += Math.sin(TAU * hz * k * t) / k; return (v + Math.sin(TAU * hz * t)) * Math.min(1, t * 250) * Math.exp(-t * 7.5); }), 620));
const keys = (notes) => finish(lp(make(0.55, (t) => notes.reduce((v, h) => v + Math.sin(TAU * h * t + 1.5 * Math.exp(-t * 9) * Math.sin(TAU * h * 2 * t)), 0) * Math.min(1, t * 300) * Math.exp(-t * 6.5)), 3200));
const pad = (notes, sec) => finish(lp(lp(make(sec, (t) => { let v = 0; for (const h of notes) for (const d of [0.997, 1.003]) for (const k of [1, 2, 3]) v += Math.sin(TAU * h * d * k * t + k * h) / (k * k); return v * Math.min(1, t / 0.4, (sec - t) / 0.4); }), 1000), 1500), 0.8);
// D minor: i, VI, III, VII. One chord per bar.
const CH = [[293.66, 349.23, 440, 523.25], [233.08, 293.66, 349.23, 440], [261.63, 349.23, 440, 523.25], [261.63, 329.63, 392, 466.16]], RT = [73.42, 58.27, 87.31, 65.41];
const PADS = CH.map((c) => pad(c.map((h) => h / 2), 2.25)), KEYS = CH.map(keys), BASS = RT.map(bass), BASS8 = RT.map((h) => bass(h * 2));

// ---- arrangement: [from, to, energy, gain dB]
export const SECTIONS = [
  [0, on(74), 3, -9], [on(74), on(328), 1, -10], [on(328), CUTS.painter, 2, -9], [CUTS.painter, CUTS.art, 1, -10], [CUTS.art, CUTS.papers, 2, -9], [CUTS.papers, on(1368), 3, -8], [on(1368), CUTS.man, 2, -9.5], [CUTS.man, on(1621), 1, -8.5], [on(1621), CUTS.planes, 2, -8.5], [CUTS.planes, CUTS.start, 3, -8], [CUTS.start, CUTS.escape, 1, -10],
  [CUTS.escape, CUTS.queue, 2, -9], [CUTS.queue, CUTS.problems, 1, -9], [CUTS.problems, CUTS.question, 3, -7.5], [CUTS.question, BREATH[0], 2, -8.5], [...BREATH, null, null], [BREATH[1], ANCHOR, -1, -9], [ANCHOR, LOCKUP, 4, -2], [LOCKUP, END, -2, -4],
];
const music = buf(N), drums = buf(N), pump = new Float32Array(N).fill(1), S16 = BEAT / 4, hits = [];
const at = (n) => Math.round((ANCHOR + n * S16) * SPF), first = Math.ceil(-ANCHOR / S16);
const K = {1: [0, 8], 2: [0, 6, 8], 3: [0, 4, 8, 12], 4: [0, 4, 8, 12]};
for (let n = first; at(n) < N; n++) {
  const f = ANCHOR + n * S16, sec = SECTIONS.find(([a, b]) => f >= a - 0.5 && f < b - 0.5); if (!sec) continue;
  const e = sec[2], s = ((n % 16) + 16) % 16, bar = Math.floor(n / 16), c = ((bar % 4) + 4) % 4, p = at(n), left = (sec[1] - f) / S16; if (e === null || p < 0) continue;
  const fill = e > 0 && left <= 4 && sec[1] !== LOCKUP;
  if (e === -1) { const u = (f - BREATH[1]) / 139; if (s % 4 === 0) add(drums, wood, p, 0.16 + 0.12 * u, -0.2); if (u > 0.5 && s % 2 === 0) add(drums, hat, p, 0.05 + 0.14 * u, 0.3); if (u > 0.78) add(drums, clap, p, 0.04 + 0.3 * (u - 0.78)); continue; }
  if (e < 1) continue;
  if (s === 0) add(music, PADS[c], p, e > 3 ? 0.2 : 0.15);
  if (K[e].includes(s)) { add(drums, kick, p, e > 3 ? 0.78 : e === 1 ? 0.5 : 0.62); hits.push(p); for (let i = 0; i < 9600 && p + i < N; i++) pump[p + i] = Math.min(pump[p + i], 0.32 + 0.68 * (i / 9600)); }
  if (s === 4 || s === 12) add(drums, clap, p, e === 1 ? 0.12 : e > 3 ? 0.36 : 0.26, 0.05);
  if (s % 4 === 2) add(drums, e > 2 ? open : hat, p, e > 2 ? 0.13 : 0.12, 0.25); else if (e > 1) add(drums, hat, p, s % 2 ? 0.045 : 0.075, -0.2);
  if (e > 1 && [3, 11].includes(s)) add(drums, wood, p, 0.09, -0.35);
  if ((e > 1 ? [0, 3, 6, 10, 14] : [0, 10]).includes(s)) add(music, s === 14 ? BASS8[c] : BASS[c], p, 0.34);
  if (e > 1 && [2, 7, 10].includes(s)) add(music, KEYS[c], p, e > 2 ? 0.17 : 0.12, s === 7 ? 0.25 : -0.2);
  if (fill) add(drums, clap, p, 0.1 + 0.05 * (4 - left));
}
for (const f of HITS) add(drums, land, Math.round(f * SPF), 0.42);
// The cake: one hit on each 12-frame cut, on top of the beat.
for (const f of [0, 12, 24, 36, 48].map((d) => ANCHOR + d)) add(drums, f === ANCHOR ? land : clap, f * SPF, f === ANCHOR ? 0.9 : 0.42);
const riser = hp(make(139 / 60, (t) => rnd() * (t / 2.317) ** 2.4), 1400); add(music, riser, BREATH[1] * SPF, 0.16);
const last = finish(make(2.5, (t) => [73.42, 146.83, 220, 293.66, 369.99].reduce((v, h, i) => v + (Math.sin(TAU * h * t) + 0.3 * Math.sin(TAU * h * 2.002 * t)) / (i + 1.4), 0) * Math.min(1, t * 60) * Math.exp(-t * 1.3))); add(music, last, LOCKUP * SPF, 0.6); add(drums, kick, LOCKUP * SPF, 0.7);
const bed = buf(N); let q = 0, m = 0;
for (const c of [0, 1]) for (let i = 0; i < N; i++) bed[c][i] = music[c][i] * pump[i] + drums[c][i];
for (let i = 677 * SPF; i < 3290 * SPF; i++) { q += bed[0][i] ** 2 + bed[1][i] ** 2; m += 2; }
const norm = db(-16) / Math.sqrt(q / m); for (const c of bed) for (let i = 0; i < N; i++) c[i] = Math.tanh(c[i] * norm * 0.8) / 0.8;
mkdirSync("work/v20/audio", {recursive: true});
const g = new Float32Array(N);
SECTIONS.forEach(([a, b, , dB], i) => { const now = dB === null ? 0 : db(dB), prev = i && SECTIONS[i - 1][3] !== null ? db(SECTIONS[i - 1][3]) : 0, r = a === ANCHOR || !i ? 1 : 3 * SPF; for (let k = Math.round(a * SPF); k < Math.min(N, Math.round(b * SPF)); k++) g[k] = now === 0 ? 0 : prev + (now - prev) * Math.min(1, (k - a * SPF) / r); });
for (let k = 0; k < 2 * SPF; k++) g[(BREATH[0] - 2) * SPF + k] *= 1 - k / (2 * SPF); for (let k = 0; k < 40 * SPF; k++) g[N - 40 * SPF + k] *= 1 - k / (40 * SPF);
for (const c of bed) for (let i = 0; i < N; i++) c[i] *= g[i];
wav("work/v20/audio/music.wav", bed);
writeFileSync("work/v20/audio/kicks.json", JSON.stringify(hits));

// ---- effects, kept few
const swell = (t, d) => Math.sin(Math.PI * Math.min(1, t / d)) ** 1.5;
const lfo = (t, hz) => 0.6 + 0.4 * Math.sin(TAU * hz * t);
const sfx = {
  "mechanical-click": finish(hp(make(0.16, (t) => (rnd() * 0.5 + Math.sin(TAU * 2900 * t)) * Math.exp(-t * 260) + (t > 0.055 ? 0.45 * (rnd() * 0.5 + Math.sin(TAU * 2100 * t)) * Math.exp(-(t - 0.055) * 240) : 0)), 700)),
  "brush-drag": finish(hp(lp(make(1.5, (t) => rnd() * (swell(t, 0.7) * lfo(t, 23) + (t > 0.75 ? 0.7 * swell(t - 0.75, 0.7) * lfo(t, 19) : 0))), 3600), 700)),
  "paper-rustle": finish(hp(make(0.33, (t, i) => rnd() * swell(t, 0.33) * (Math.floor(i / 420) * 7919 % 11 > 4 ? 1 : 0.25)), 1800)),
  "ui-click": finish(make(0.1, (t) => (Math.sin(TAU * 1450 * t) + 0.3 * Math.sin(TAU * 2900 * t)) * Math.exp(-t * 95))),
  "sub-thud": finish(make(0.5, (t) => Math.sin(TAU * (40 * t + 3 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 8) + rnd() * 0.05 * Math.exp(-t * 90))),
  "ganache-pour": finish(lp(make(1.6, (t) => rnd() * swell(t, 1.6) * lfo(t, 5.3) + 0.12 * Math.sin(TAU * (190 + 40 * Math.sin(TAU * 3.1 * t)) * t) * swell(t, 1.6)), 620)),
  "resolve-chord": finish(make(2.5, (t) => [73.42, 146.83, 185, 220, 293.66].reduce((v, h, i) => v + (Math.sin(TAU * h * t) + 0.3 * Math.sin(TAU * h * 2.002 * t)) / (i + 1.4), 0) * Math.min(1, t * 14) * Math.exp(-t * 1.25))),
};
const SFX = [[62, "mechanical-click", -22, 10], [CUTS.painter, "brush-drag", -22, 90], ...[1088, 1108, 1131, 1150, 1174, 1196, 1334].map((f) => [f, "paper-rustle", -23, 20]), [1796, "paper-rustle", -23, 20], [1852, "paper-rustle", -24, 20], [1932, "paper-rustle", -24, 20], [CUTS.start, "paper-rustle", -23, 20], [2148, "paper-rustle", -23, 20], ...[CUTS.escape, CUTS.kitchen, CUTS.queue, CUTS.problems, CUTS.question].map((f) => [f - 1, "sub-thud", -20, 30]), [2885, "ui-click", -25, 8], [ANCHOR, "ganache-pour", -21, 48]];
const out = buf(N); for (const [f, name, gain, max] of SFX) { const a = sfx[name].slice(0, max * SPF), rel = Math.min(1200, a.length); for (let i = 0; i < rel; i++) a[a.length - rel + i] *= 1 - i / rel; add(out, a, f * SPF, db(gain)); }
wav("work/v20/audio/sfx.wav", out);
