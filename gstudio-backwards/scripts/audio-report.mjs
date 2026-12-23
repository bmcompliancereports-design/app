import {readFileSync, writeFileSync} from "node:fs";
const S = 800, read = (f) => { const b = readFileSync(f); let o = 12; while (b.toString("latin1", o, o + 4) !== "data") o += 8 + b.readUInt32LE(o + 4); return b.subarray(o + 8); };
const level = (b, a, z) => { let s = 0, mx = 0; const n = (z - a) * S; for (let i = a * S; i < z * S; i += 1) { const v = b.readIntLE(i * 6, 3) / 8388608; s += v * v; mx = Math.max(mx, Math.abs(v)); } return {rmsDb: +(10 * Math.log10(s / n + 1e-12)).toFixed(1), peak: mx}; };
const pre = read("work/music-automated.wav"), post = read("work/music-ducked.wav"), sfx = read("work/sfx-mix.wav"), vo = read("work/voiceover-leveled.wav");
// Ducking depth where the voice is actually speaking.
const cuts = []; for (let f = 24; f < 4250; f += 12) if (level(vo, f, f + 12).rmsDb > -22) { const a = level(pre, f, f + 12), b = level(post, f, f + 12); if (a.rmsDb > -70) cuts.push(a.rmsDb - b.rmsDb); }
cuts.sort((a, b) => a - b);
const p1 = JSON.parse(readFileSync("qc/loudnorm-pass1.json")), p2 = JSON.parse(readFileSync("qc/loudnorm-pass2.json"));
const silent = [pre, sfx].every((b) => level(b, 4268, 4434).peak === 0) && level(post, 4268, 4434).peak < 1e-5;
const r = {voiceGainDb: +process.env.VOICE_GAIN, voEEndSample: +process.env.E_END, voDEndSample: +process.env.D_END, medianDuckingDb: +cuts[cuts.length >> 1].toFixed(1), musicAndSfxSilent4268to4434: silent, beforeNormalise: {LUFS: +p1.input_i, truePeak: +p1.input_tp}, master: {LUFS: +p2.input_i, truePeak: +p2.input_tp, LRA: +p2.input_lra, linearGainDb: +process.env.MASTER_GAIN, loudnessTargetMissedBy: +Math.max(0, -14 - p2.input_i).toFixed(1)}};
writeFileSync("qc/audio-report.json", JSON.stringify(r, null, 1) + "\n"); console.log(r);
if (!silent || r.master.truePeak > -1) process.exit(1);
