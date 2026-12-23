// Conforms every supplied clip to 60 fps constant rate in public/intermediates. Originals are never touched.
// Duplicated frames only: no interpolation, no generative upscaling.
import {spawn} from "node:child_process";
import {existsSync, mkdirSync, statSync, writeFileSync} from "node:fs";
import {ASSETS, SHOTS, isVideo, run} from "./shared.mjs";
mkdirSync("public/intermediates", {recursive: true});
const out = {};
await Promise.all(SHOTS.filter(isVideo).map(async (s) => {
  const src = ASSETS + s.asset;
  if (!existsSync(src)) { out[s.id] = {file: null, frames: 0, width: 0, height: 0, missing: src}; return; }
  const file = `intermediates/${s.id}.mp4`, dst = `public/${file}`;
  if (!existsSync(dst) || statSync(dst).mtimeMs < statSync(src).mtimeMs) {
    const code = await new Promise((r) => spawn("ffmpeg", ["-v", "error", "-y", "-i", src, "-map", "0:v:0", "-an", "-vf", "fps=60", "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-g", "15", "-threads", "2", dst], {stdio: "inherit"}).on("close", r));
    if (code) throw new Error(`conform failed: ${src}`);
  }
  const [width, height, frames] = run("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=width,height,nb_read_packets", "-of", "csv=p=0", dst]).trim().split(",").map(Number);
  out[s.id] = {file, frames, width, height};
}));
const sorted = Object.fromEntries(SHOTS.filter(isVideo).map((s) => [s.id, out[s.id]]));
writeFileSync("src/config/media.json", JSON.stringify(sorted, null, 1) + "\n");
console.table(sorted);
