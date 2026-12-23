// Asset inventory and timeline checks. Writes qc/asset-report.json. Exits 1 if the final render must not run.
import {existsSync, mkdirSync, readFileSync, statSync, writeFileSync} from "node:fs";
import {ASSETS, MASTER_V11 as M, SHOTS, isVideo, probe, sha256} from "./shared.mjs";
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const media = existsSync("src/config/media.json") ? read("src/config/media.json") : {};
const ranges = read("src/config/source-ranges.json"), crops = read("src/config/resolved-assets.json");
const errors = [], warnings = [];
const need = (ok, msg) => { if (!ok) errors.push(msg); };

let at = 0;
for (const s of SHOTS) { need(s.fromFrame === at, `${s.id} starts at ${s.fromFrame}, expected ${at}`); need(s.durationInFrames > 0, `${s.id} has no duration`); at = s.fromFrame + s.durationInFrames; }
need(at === M.durationInFrames, `timeline is ${at} frames`);
const total = (n) => SHOTS.filter((s) => s.asset?.includes(n)).reduce((a, s) => a + s.durationInFrames, 0);
need(total("Cover-BuildQuote") === 174, "BuildQuote is not 174 frames");
need(total("Cover-Villa-Solara") === 101 && SHOTS.find((s) => s.id.includes("VILLA")).fromFrame === 3427, "Villa Solara is not 101 frames from 3427");
need(SHOTS.filter((s) => /Mer-Nel|Ganache/.test(s.asset ?? "")).every((s) => s.fromFrame >= M.protected.merNelsReveal), "Mer-Nel's appears early");
const covers = new Set(SHOTS.map((s) => s.asset).filter((a) => a?.startsWith("covers/")));
need(covers.size === 13, `${covers.size} of 13 covers used`);
SHOTS.forEach((s, i) => { const p = SHOTS[i - 1]; if (p && s.transition !== "CUT" && s.transition === p.transition) errors.push(`${s.id} repeats ${s.transition}`); });
for (const s of SHOTS) if (s.asset && !isVideo(s) && s.layerStack !== "lockup") need(crops[s.id]?.asset === s.asset, `${s.id} has no crop for ${s.asset}`);

const extra = ["audio/voE_smirk_2.mp3", "audio/voD1rest.mp3", "audio/music-bed.wav", ...["mechanical-click", "brush-drag", "paper-rustle", "ui-click", "sub-thud", "ganache-pour", "resolve-chord"].map((n) => `audio/sfx/${n}.wav`), "references/REF_01.mp4", "references/REF_02.mp4", "references/REF_03.mp4", "brand/grain.png", "fonts/ArchivoNarrow-Regular.woff2", "fonts/ArchivoNarrow-Bold.woff2", "fonts/BodoniModa-Regular.woff2"];
mkdirSync("work", {recursive: true});
const seenFile = "work/original-hashes.json", seen = existsSync(seenFile) ? read(seenFile) : {};
const assets = [...new Set([...SHOTS.map((s) => s.asset).filter(Boolean), ...extra])].map((a) => {
  const f = ASSETS + a;
  if (!existsSync(f)) { errors.push(`MISSING ${f}`); return {path: a, status: "missing"}; }
  const r = {path: a, status: "ok", bytes: statSync(f).size, sha256: sha256(f)};
  if (!a.startsWith("audio/sfx") && !a.includes("music-bed")) { if (seen[a] && seen[a] !== r.sha256) errors.push(`MODIFIED ORIGINAL ${f}`); seen[a] ??= r.sha256; }
  if (/\.(woff2|svg)$/.test(a)) return r;
  try {
    const p = probe(f), v = p.streams.find((x) => x.codec_type === "video"), au = p.streams.find((x) => x.codec_type === "audio");
    Object.assign(r, v && {width: v.width, height: v.height, codec: v.codec_name, orientation: v.width > v.height ? "landscape" : "portrait"}, /\.(mp4|mov|mp3|wav)$/.test(a) && {durationSeconds: +(+p.format.duration).toFixed(3), audio: au ? `${au.codec_name} ${au.sample_rate} Hz ${au.channels} ch` : null}, v && /\.(mp4|mov)$/.test(a) && {fps: v.avg_frame_rate});
  } catch { errors.push(`UNDECODABLE ${f}`); r.status = "undecodable"; }
  return r;
});
writeFileSync(seenFile, JSON.stringify(seen, null, 1));

const sourceRanges = SHOTS.filter(isVideo).map((s) => {
  const m = media[s.id], start = ranges[s.id]?.start;
  const r = {shot: s.id, asset: s.asset, sourceStartFrame: start, sourceEndFrame: start == null ? null : start + s.durationInFrames, framesNeeded: s.durationInFrames, framesSupplied: m?.frames ?? 0, note: ranges[s.id]?.why};
  if (m?.file && start == null) errors.push(`NO SOURCE RANGE CHOSEN for ${s.id}`);
  if (m?.file && start != null) {
    r.shortBy = Math.max(0, r.sourceEndFrame - m.frames);
    if (r.shortBy > 1) errors.push(`TOO SHORT ${s.asset}: ${s.id} needs ${s.durationInFrames} frames, ${m.frames - start} supplied`);
    else if (r.shortBy === 1) warnings.push(`${s.id} repeats its last frame once`);
  }
  return r;
});
writeFileSync("qc/source-ranges.json", JSON.stringify(sourceRanges, null, 1) + "\n");
writeFileSync("qc/asset-report.json", JSON.stringify({renderAllowed: !errors.length, errors, warnings, assets}, null, 1) + "\n");
console.log(`${assets.filter((a) => a.status === "ok").length}/${assets.length} assets ok`);
for (const w of warnings) console.log("warn  " + w);
for (const e of errors) console.log("BLOCK " + e);
if (errors.length) process.exit(1);
console.log("PASS");
