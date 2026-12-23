// Reads the real files and writes ASSET_MANIFEST_V20.json. Anything not on disk is reported as NOT_RECEIVED, never assumed.
import {existsSync, readdirSync, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
const root = "public/assets", rows = [];
const why = {
  "../../work/superseded/clip01_gstudio_v3.mp4": ["EXCLUDE", "V2.0.1 s01: superseded opening"], "../../work/superseded/clip03_painter_back.mp4": ["EXCLUDE", "V2.0.1 s01: superseded painter footage"],
  "../../work/superseded/music-bed.wav": ["REPLACE", "Synthesised for V1.1 at 120 BPM; V2.0 specifies 128"], "../../work/superseded/Cover-Mer-Nels.jpg": ["EXCLUDE", "V2.0.1 s01: static cover may not stand in for Clip 10"],
};
const events = JSON.parse(readFileSync("EDL_V20.json", "utf8")).events, extra = {"voE_smirk_2.mp3": "from 18, cut in silence after \"even flowcharts\"", "voF_before.mp3": "from 2022, new take", "voD1rest.mp3": "from 3390, last line only"};
const usedBy = (f) => extra[f] ?? (events.filter((e) => e.source.includes(f)).map((e) => `${e.in}-${e.out}`).join(", ") || null);
for (const dir of ["opening", "covers", "editorial", "showcase", "audio", "references", "v20", "v20b", "../../work/superseded"]) for (const f of readdirSync(`${root}/${dir}`).sort()) {
  const p = `${root}/${dir}/${f}`; if (!/\.(mp4|mov|jpg|png|mp3|wav)$/.test(f)) continue;
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", p])), v = j.streams.find((s) => s.codec_type === "video"), video = /\.(mp4|mov)$/.test(f);
  const [status, reason] = why[`${dir}/${f}`] ?? (dir === "references" ? ["REFERENCE_ONLY", ""] : ["RETAIN", ""]);
  rows.push({file: f, path: p, status, ...(reason && {reason}), ...(v && {width: v.width, height: v.height}), ...(video && {fps: v.avg_frame_rate}), ...((video || dir === "audio") && {seconds: +(+j.format.duration).toFixed(3)}), assignedFrames: usedBy(f), sha256: createHash("sha256").update(readFileSync(p)).digest("hex")});
}
const need = [["Clip 08", "creative identity: the message named Clips 4-8 but carried four files", "REPLACE"]];
const generated = [{name: "Essay pages", status: "GENERATE", method: "The founder's published text, typeset by scripts/v20/build-sheets.cjs", frames: "1087-1706"}, {name: "Soundtrack", status: "GENERATE", method: "Original 128 BPM score synthesised by scripts/v20/generate-music.mjs", frames: "0-4020, silent 3368-3395"}, {name: "voF_before.mp3", status: "GENERATE", method: "New narration take, approved by the founder", frames: "2022-3356"}];
const missing = need.map(([name, use, s]) => ({name, use, status: s ?? (name.startsWith("REF") ? "REFERENCE_ONLY" : "REPLACE"), received: false, expectedFolder: name.startsWith("REF") ? `${root}/references/` : name === "Soundtrack" ? `${root}/audio/` : `${root}/v20/`, inFolder: existsSync(`${root}/v20`) ? readdirSync(`${root}/v20`) : []}));
const active = rows.filter((r) => r.status === "RETAIN").length;
writeFileSync("ASSET_MANIFEST_V20.json", JSON.stringify({complete: false, counts: {onDisk: rows.length, retained: active, notReceived: missing.length}, notReceived: missing, generated, assets: rows}, null, 1) + "\n");
console.log(rows.length, "on disk,", active, "retained,", missing.length, "not received");
