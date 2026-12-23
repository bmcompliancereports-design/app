// Original score and effects, synthesised from scratch with a fixed seed. 120 BPM, 48 kHz stereo.
// Frames x 800 = samples, so every hit is sample-accurate against the picture.
import {mkdirSync, writeFileSync} from "node:fs";
import {MASTER_V11 as M, MUSIC_MAP, MUSIC_RAMP_FRAMES, SFX_MAP} from "./shared.mjs";
const SR = 48000, SPF = 800, N = M.durationInFrames * SPF, BEAT = 30 * SPF, TAU = Math.PI * 2;
let seed = 1107;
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
const kick = finish(make(0.32, (t) => Math.sin(TAU * (48 * t + 5.2 * (1 - Math.exp(-t * 38)))) * Math.exp(-t * 13)));
const rim = finish(hp(make(0.07, (t) => (Math.sin(TAU * 1720 * t) * 0.6 + Math.sin(TAU * 2480 * t) * 0.4 + rnd() * 0.25) * Math.exp(-t * 85)), 500));
const wood = finish(make(0.12, (t) => (Math.sin(TAU * 610 * t) + 0.4 * Math.sin(TAU * 1490 * t)) * Math.exp(-t * 48)));
const shaker = finish(hp(make(0.09, (t) => rnd() * Math.min(1, t * 90) * Math.exp(-t * 55)), 5200));
const metal = finish(hp(make(0.9, (t) => (Math.sin(TAU * 2093 * t) + 0.6 * Math.sin(TAU * 3181 * t) + 0.35 * Math.sin(TAU * 4723 * t)) * Math.exp(-t * 6)), 900));
const sub = (hz, sec) => finish(make(sec, (t) => (Math.sin(TAU * hz * t) + 0.22 * Math.sin(TAU * hz * 2 * t)) * Math.min(1, t * 60) * Math.exp(-t * 2.4)));
const pad = (notes, sec) => {
  const a = make(sec, (t) => { let v = 0; for (const h of notes) for (const d of [0.997, 1, 1.003]) for (const k of [1, 2, 3]) v += Math.sin(TAU * h * d * k * t + k * h) / (k * k); return v * Math.min(1, t / 0.9, (sec - t) / 0.9); });
  return finish(lp(lp(a, 900), 1400), 0.8);
};
// D minor family with a D major arrival at the end. One chord per two bars.
const CHORDS = [[73.42, 146.83, 220, 261.63], [58.27, 146.83, 174.61, 220], [87.31, 130.81, 174.61, 220], [65.41, 130.81, 164.81, 196]];
const ROOTS = [36.71 * 1.5, 58.27, 43.65, 65.41 / 1.0];

// ---- score at a constant working level. Section gain comes afterwards from MUSIC_MAP.
const score = buf(N);
const pads = CHORDS.map((c) => pad(c, 4.6));
for (let i = 0, at = 0; at < N; i++, at += BEAT * 8) add(score, pads[i % 4], at, 0.2);
const LEVEL = {sparse_intro: 0, organic_texture: 0, restrained_public_service: 0, breath: -1, minimal_percussion: 1, hospitality_open: 1, reveal_under_final_words: 1, warm_resolve: 1, editorial_pulse: 2, portfolio_pulse: 2, controlled_build: 2, editorial_acceleration: 3, precision_percussion: 3, commercial_payoff: 3, backwards_accent: -1, final_chord_tail: -1};
const S16 = BEAT / 4;
for (let step = 0; step * S16 < N; step++) {
  const at = step * S16, sec = MUSIC_MAP.find(([a, b]) => at / SPF >= a && at / SPF < b), lv = sec[3] === null ? -1 : LEVEL[sec[2]];
  const s = step % 16, bar = Math.floor(step / 16), swing = s % 2 ? Math.round(S16 * 0.16) : 0;
  if (lv < 0) continue;
  if (s === 0) add(score, sub(ROOTS[Math.floor(bar / 2) % 4], 0.9), at, 0.34);
  if (lv === 0) { if (s === 12) add(score, wood, at, 0.1, -0.3); if (s === 6 && bar % 2) add(score, metal, at, 0.03, 0.4); continue; }
  if (s === 0 || (lv > 1 && s === 10)) add(score, kick, at + swing, s ? 0.36 : 0.5);
  if (s === 4 || s === 12) add(score, rim, at, lv > 1 ? 0.2 : 0.12, 0.12);
  if (lv > 1 && (s === 7 || (s === 14 && bar % 2))) add(score, wood, at + swing, 0.14, -0.35);
  if (lv > 1 && s % 4 === 2) add(score, shaker, at, 0.08, 0.3);
  if (lv > 2 && (s === 3 || s === 11)) add(score, shaker, at + swing, 0.06, -0.3);
  if (lv > 2 && s === 8 && bar % 2) add(score, metal, at, 0.035, 0.45);
}
const rms = (() => { let s = 0, n = 0; for (let i = 0; i < 4200 * SPF; i++) { s += score[0][i] ** 2 + score[1][i] ** 2; n += 2; } return Math.sqrt(s / n); })();
const norm = db(-16) / rms;
for (const c of score) for (let i = 0; i < N; i++) c[i] = Math.tanh(c[i] * norm * 0.9) / 0.9;
mkdirSync("public/assets/audio/sfx", {recursive: true});
wav("public/assets/audio/music-bed.wav", score);

// ---- gain automation. Gains are relative to a -16 LUFS bed, silence is exact.
const auto = buf(N), g = new Float32Array(N), ramp = MUSIC_RAMP_FRAMES * SPF;
for (const [i, [a, b, , gain]] of MUSIC_MAP.entries()) {
  const now = gain === null ? 0 : db(gain), prev = i && MUSIC_MAP[i - 1][3] !== null ? db(MUSIC_MAP[i - 1][3]) : 0;
  // Rising out of silence at the reveal is immediate: the cut lands on the word.
  const r = a === M.protected.merNelsReveal ? 240 : ramp;
  for (let k = a * SPF; k < b * SPF; k++) { const p = Math.min(1, (k - a * SPF) / r); g[k] = now === 0 ? 0 : prev + (now - prev) * p; }
  // Fade before silence so the drop itself is silent from its first sample.
  if (now === 0 && i && prev > 0) for (let k = 0; k < ramp; k++) g[a * SPF - ramp + k] *= 1 - k / ramp;
}
const tail = 60 * SPF;
for (let k = 0; k < tail; k++) g[N - tail + k] *= 1 - k / tail;
for (const c of [0, 1]) for (let i = 0; i < N; i++) auto[c][i] = score[c][i] * g[i];
wav("work/music-automated.wav", auto);

// ---- effects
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
for (const [k, a] of Object.entries(sfx)) wav(`public/assets/audio/sfx/${k}.wav`, [a, a]);
const fx = buf(N);
for (const [frame, name, gain, max] of SFX_MAP) {
  const a = sfx[name].slice(0, max * SPF), rel = Math.min(1200, a.length);
  for (let i = 0; i < rel; i++) a[a.length - rel + i] *= 1 - i / rel;
  add(fx, a, frame * SPF, db(gain) / 0.9);
}
for (const c of fx) c.fill(0, 4268 * SPF, 4434 * SPF);
wav("work/sfx-mix.wav", fx);
console.log(`music bed RMS normalised by ${norm.toFixed(2)}; ${N} samples per channel`);
