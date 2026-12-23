// Rules of the Quiet Precision revision that can be checked without rendering. Writes EDL_V23.json.
import {readFileSync, writeFileSync} from "node:fs";
import {T} from "../../src/v23/cuts.ts";
import {EXCLUDED, SHOTS, WINDOWS, srcFrame} from "../../src/v23/shots.ts";
import {on} from "../../src/v20/grid.ts";
const bad = [], used = {}, edl = [];
for (const [id, s] of Object.entries(SHOTS)) {
  let prev = null, peak = 0;
  for (let f = s.from; f < s.to; f++) {
    const x = srcFrame(id, f), n = Math.round(x);
    if (!WINDOWS[s.src].some(([a, b]) => x >= a && x <= b)) bad.push(`${id} frame ${f}: source ${x.toFixed(1)} is outside the windows`);
    if (EXCLUDED[s.src].some(([a, b]) => x >= a && x <= b)) bad.push(`${id} frame ${f}: source ${x.toFixed(1)} is excluded`);
    if (prev !== null) peak = Math.max(peak, Math.abs(x - prev)); prev = x;
    if (id !== "batchBack") (used[s.src] ??= {})[n] = [...((used[s.src] ?? {})[n] ?? []), id];
  }
  if (peak > 3.4) bad.push(`${id} runs at ${peak.toFixed(2)}x`);
  edl.push({id, source: `${s.src}-Showcase.mp4`, film: [s.from, s.to], sourceFrames: [srcFrame(id, s.from), srcFrame(id, s.to - 1)].map((x) => +x.toFixed(1)), peakSpeed: +peak.toFixed(2)});
}
let repeats = 0; for (const m of Object.values(used)) for (const ids of Object.values(m)) if (new Set(ids).size > 1) repeats++;
if (repeats > 4) bad.push(`${repeats} source frames are used by two shots`);
const cuts = Object.values(T); for (const [k, f] of Object.entries(T)) if (k !== "dark" && Math.abs(f - on(f)) > 0.51) bad.push(`${k} is off the grid`);
const lines = JSON.parse(readFileSync("src/v23/subtitles.json", "utf8")); lines.forEach((l, i) => { if (i && l.from < lines[i - 1].to) bad.push(`two lines at ${l.from}`); if (l.to - l.from < 45) bad.push(`"${l.text}" is up for ${l.to - l.from} frames`); });
writeFileSync("EDL_V23.json", JSON.stringify({frames: 4920, fps: 60, cuts: [...new Set([...cuts, 4434, 4446, 4458, 4470, 4482])], named: T, showcase: edl, subtitles: lines.length}, null, 1) + "\n");
console.log({pass: !bad.length, bad, repeats, shots: edl.map((e) => `${e.id} ${e.peakSpeed}x`).join(", ")}); process.exit(bad.length ? 1 : 0);
