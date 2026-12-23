import {spawnSync} from "node:child_process";
import {writeFileSync} from "node:fs";
import {MASTER_V11 as M, run} from "./shared.mjs";
const f = process.argv[2] ?? `out/${M.export.filename}`;
const FRAMES = +(process.argv[4] ?? M.durationInFrames);
const p = JSON.parse(run("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", f]));
const v = p.streams.find((s) => s.codec_type === "video"), a = p.streams.find((s) => s.codec_type === "audio");
const dec = spawnSync("ffmpeg", ["-v", "error", "-i", f, "-f", "null", "-"]).stderr.toString().trim();
const L = JSON.parse(spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-vn", "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"]).stderr.toString().match(/\{[\s\S]*\}/)[0]);
const checks = {
  size: v.width === 1080 && v.height === 1920, constant60: v.r_frame_rate === "60/1" && v.avg_frame_rate === "60/1",
  frameCount: +v.nb_read_frames === FRAMES, h264: v.codec_name === "h264", yuv420p: v.pix_fmt === "yuv420p", bt709: v.color_space === "bt709",
  aac48k: a?.codec_name === "aac" && a.sample_rate === "48000", duration: Math.abs(+v.duration - FRAMES / 60) < 0.001, decodesCleanly: dec === "", truePeak: +L.input_tp <= -1,
};
const report = {file: f, pass: Object.values(checks).every(Boolean), checks, measured: {frames: +v.nb_read_frames, videoSeconds: +v.duration, containerSeconds: +p.format.duration, bytes: +p.format.size, LUFS: +L.input_i, truePeak: +L.input_tp}, decodeErrors: dec || null};
writeFileSync(process.argv[3] ?? (f.startsWith("out/") ? "qc/final-report.json" : "qc/draft-report.json"), JSON.stringify(report, null, 1) + "\n");
console.log(report); if (!report.pass) process.exit(1);
