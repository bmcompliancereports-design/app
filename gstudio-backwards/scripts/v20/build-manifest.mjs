// Reads the real files and writes ASSET_MANIFEST_V20.json. Anything not on disk is reported as NOT_RECEIVED, never assumed.
import {existsSync, readdirSync, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
const root = "public/assets", rows = [];
const why = {
  "opening/clip01_gstudio_v3.mp4": ["EXCLUDE", "V2.0.1 s01: superseded opening"], "opening/clip03_painter_back.mp4": ["EXCLUDE", "V2.0.1 s01: superseded painter footage"],
  "audio/music-bed.wav": ["REPLACE", "Synthesised for V1.1 at 120 BPM; V2.0 specifies 128"], "covers/Cover-Mer-Nels.jpg": ["EXCLUDE", "V2.0.1 s01: static cover may not stand in for Clip 10"],
};
const used = {"Cover-AtelierBook.jpg": "3035-3107", "Cover-MemberCircle.jpg": "3107-3179", "KP-Quest-Showcase.mp4": "3179-3257", "Cover-Jukebox.jpg": "3257-3329", "Cover-KP-Quest.png": "3329-3427", "Cover-Villa-Solara-StayDirect.png": "3427-3528", "Cover-Pulo-Sereno.png": "3528-3600", "Pulo-Sereno-Showcase.mp4": "3600-3684", "Cover-BuildQuote.png": "3684-3749"};
for (const dir of ["opening", "covers", "editorial", "showcase", "audio", "references"]) for (const f of readdirSync(`${root}/${dir}`).sort()) {
  const p = `${root}/${dir}/${f}`; if (!/\.(mp4|mov|jpg|png|mp3|wav)$/.test(f)) continue;
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", p])), v = j.streams.find((s) => s.codec_type === "video"), video = /\.(mp4|mov)$/.test(f);
  const [status, reason] = why[`${dir}/${f}`] ?? (dir === "references" ? ["REFERENCE_ONLY", ""] : ["RETAIN", ""]);
  rows.push({file: f, path: p, status, ...(reason && {reason}), ...(v && {width: v.width, height: v.height}), ...(video && {fps: v.avg_frame_rate}), ...((video || dir === "audio") && {seconds: +(+j.format.duration).toFixed(3)}), assignedFrames: used[f] ?? null, sha256: createHash("sha256").update(readFileSync(p)).digest("hex")});
}
const need = [["Clip 01", "traditional art"], ["Clip 02", "traditional art"], ["Clip 03", "opening, to be generated from Clip 04", "GENERATE"], ["Clip 04", "opening reference"], ["Clip 05", "creative identity"], ["Clip 06", "creative identity"], ["Clip 07", "creative identity"], ["Clip 08", "creative identity"], ["Clip 09", "BatchCraft animated texture"], ["Clip 10", "Mer-Nel's storefront"], ["REF_04", "cascade screenshot"], ["REF_05", "gallery screenshot"], ["Soundtrack", "V2.0 names a 128 BPM music-bed.wav"]];
const missing = need.map(([name, use, s]) => ({name, use, status: s ?? (name.startsWith("REF") ? "REFERENCE_ONLY" : "REPLACE"), received: false, expectedFolder: name.startsWith("REF") ? `${root}/references/` : name === "Soundtrack" ? `${root}/audio/` : `${root}/v20/`, inFolder: existsSync(`${root}/v20`) ? readdirSync(`${root}/v20`) : []}));
const active = rows.filter((r) => r.status === "RETAIN").length;
writeFileSync("ASSET_MANIFEST_V20.json", JSON.stringify({complete: false, counts: {onDisk: rows.length, retained: active, notReceived: missing.length}, notReceived: missing, assets: rows}, null, 1) + "\n");
console.log(rows.length, "on disk,", active, "retained,", missing.length, "not received");
