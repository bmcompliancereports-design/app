// Contact sheets and hard-cut detection for the three references. Measurements feed qc/reference-analysis.json.
import {spawnSync} from "node:child_process";
import {mkdirSync, writeFileSync} from "node:fs";
import {ASSETS, probe, run} from "./shared.mjs";
mkdirSync("qc/references", {recursive: true});
const out = {};
for (const n of ["01", "02", "03"]) {
  const f = `${ASSETS}references/REF_${n}.mp4`;
  run("ffmpeg", ["-v", "error", "-y", "-i", f, "-vf", "fps=4,scale=180:-2,tile=6x6", "-fps_mode", "vfr", `qc/references/REF_${n}_sheet_%03d.jpg`]);
  const log = spawnSync("ffmpeg", ["-i", f, "-an", "-vf", "select='gt(scene,0.28)',showinfo", "-f", "null", "-"]).stderr.toString();
  writeFileSync(`qc/references/REF_${n}_scene_changes.log`, log.split("\n").filter((l) => l.includes("pts_time")).join("\n") + "\n");
  const d = +probe(f).format.duration, cuts = [...log.matchAll(/pts_time:([\d.]+)/g)].map((m) => +m[1]).filter((t) => t > 0.1);
  const edges = [0, ...cuts, d], lens = edges.slice(1).map((e, i) => e - edges[i]).sort((a, b) => a - b);
  out[`REF_${n}`] = {durationSeconds: +d.toFixed(3), hardCuts: cuts, medianShotSeconds: +lens[Math.floor(lens.length / 2)].toFixed(2), cutsPerSecond: +(cuts.length / d).toFixed(2)};
}
writeFileSync("qc/reference-analysis.json", JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify(out));
