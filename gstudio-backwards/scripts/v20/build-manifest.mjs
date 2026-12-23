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
const used = {"CLIP_01.mov": "679-1118 (in 0.000 s)", "CLIP_02.mp4": "1118-2040 (in 0.000 s; last frame holds once the clip ends)", "CLIP_09.mov": "3752-3792 (in 1.600 s, 24 source frames extracted)", "CLIP_10.mp4": "4482-4770 (in 0.000 s)", "Ganache-Macro.mp4": "4434-4482 (four 12-frame moments, four framings of one shot)", "Cover-BatchCraft.jpg": "cascade 3427-3684, 4050-4268", "Cover-LaundryLane.jpg": "cascade 3427-3684, 4050-4268", "WRITTEN_WORD_Doomsday_Fast_Cut.mov": "1690-2040", "G_STUDIO_WRITTEN_WORD_V3.mov": "1690-2040", "Cover-Ang-Saligan.jpg": "1690-2040, gallery 2960-3427", "Cover-AtelierBook.jpg": "3035-3107", "Cover-MemberCircle.jpg": "3107-3179", "KP-Quest-Showcase.mp4": "3179-3257", "Cover-Jukebox.jpg": "3257-3329", "Cover-KP-Quest.png": "3329-3427", "Cover-Villa-Solara-StayDirect.png": "3427-3528", "Cover-Pulo-Sereno.png": "3528-3600", "Pulo-Sereno-Showcase.mp4": "3600-3684", "Cover-BuildQuote.png": "3684-3749, 3941-4050, cascade 4050-4268", "Cover-Project-GABAY.jpg": "corridor 2490-2790, 3822-3858", "Cover-Project-BANTAY.jpg": "corridor 2490-2790, 3858-3894, cascade 4050-4268", "infographic-approved.png": "2040-2265, corridor", "flowchart-approved.png": "2265-2490, corridor", "LaundryLane-Showcase.mp4": "3792-3822 (in 15.000 s)", "CLIP_04.mov": "0-159 (in 0.000 s), 328-679 (in 7.900 s, last frame holds)", "CLIP_05.mov": "215-328 (in 2.100 s)", "CLIP_06.mov": "1800-2040, plane beside STRUCTURE.", "CLIP_07.mov": "159-215 (first frame held 34 frames, then plays)", "voE_smirk_2.mp3": "from 18, untouched", "voD1rest.mp3": "from 2490, untouched"};
for (const dir of ["opening", "covers", "editorial", "showcase", "audio", "references", "v20", "../../work/superseded"]) for (const f of readdirSync(`${root}/${dir}`).sort()) {
  const p = `${root}/${dir}/${f}`; if (!/\.(mp4|mov|jpg|png|mp3|wav)$/.test(f)) continue;
  const j = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", p])), v = j.streams.find((s) => s.codec_type === "video"), video = /\.(mp4|mov)$/.test(f);
  const [status, reason] = why[`${dir}/${f}`] ?? (dir === "references" ? ["REFERENCE_ONLY", ""] : ["RETAIN", ""]);
  rows.push({file: f, path: p, status, ...(reason && {reason}), ...(v && {width: v.width, height: v.height}), ...(video && {fps: v.avg_frame_rate}), ...((video || dir === "audio") && {seconds: +(+j.format.duration).toFixed(3)}), assignedFrames: used[f] ?? null, sha256: createHash("sha256").update(readFileSync(p)).digest("hex")});
}
const need = [["Clip 08", "creative identity: the message named Clips 4-8 but carried four files", "REPLACE"]];
const generated = [{name: "Clip 03", status: "GENERATE", method: "Deterministic camera move over Clip 04 footage. Not AI-generated video.", frames: "0-159"}, {name: "Soundtrack", status: "GENERATE", method: "Original 128 BPM score synthesised by scripts/v20/generate-music.mjs", frames: "0-4920, silent 4268-4295"}];
const missing = need.map(([name, use, s]) => ({name, use, status: s ?? (name.startsWith("REF") ? "REFERENCE_ONLY" : "REPLACE"), received: false, expectedFolder: name.startsWith("REF") ? `${root}/references/` : name === "Soundtrack" ? `${root}/audio/` : `${root}/v20/`, inFolder: existsSync(`${root}/v20`) ? readdirSync(`${root}/v20`) : []}));
const active = rows.filter((r) => r.status === "RETAIN").length;
writeFileSync("ASSET_MANIFEST_V20.json", JSON.stringify({complete: false, counts: {onDisk: rows.length, retained: active, notReceived: missing.length}, notReceived: missing, generated, assets: rows}, null, 1) + "\n");
console.log(rows.length, "on disk,", active, "retained,", missing.length, "not received");
