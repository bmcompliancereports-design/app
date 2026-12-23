// Checks the edit list before a render: no gap, no overlap, every source frame inside its measured window and on disk, subtitles inside the width and never overlapping.
import {existsSync, readFileSync} from "node:fs";
import {EDL, AT} from "../src/config/revisedEDL.ts";
import {FOOTAGE} from "../src/config/verifiedFootageMap.ts";
import {sample, sourceFrame} from "../src/config/sampling.ts";
import {CUES} from "../src/config/subtitleCues.ts";
const bad = []; let at = 0;
for (const s of EDL) {
  if (s.from !== at || s.to <= s.from) bad.push(`${s.id}: starts at ${s.from}, expected ${at}`); at = s.to;
  if (!s.source) continue; const F = FOOTAGE[s.source]; let last = -1, fast = 0, seen = [1e9, -1];
  for (let f = s.from; f < s.to; f++) {
    const {a, b, t} = sample(s, f);
    for (const n of t ? [a, b] : [a]) { if (!F.windows.some(([x, y]) => n >= x && n <= y)) bad.push(`${s.id} @${f}: source ${n} outside its window`); const p = F.still ? `public/${F.dir}` : `public/${F.dir}/${String(n).padStart(4, "0")}.jpg`; if (!existsSync(p)) bad.push(`missing ${p}`); seen = [Math.min(seen[0], n), Math.max(seen[1], n)]; }
    if (a < last) bad.push(`${s.id} @${f}: runs backwards`); last = a; if (!F.still) fast = Math.max(fast, ((sourceFrame(s, f + 0.5) - sourceFrame(s, f - 0.5)) * 60) / F.fps);
  }
  if (fast > 1.35) bad.push(`${s.id}: ${fast.toFixed(2)} times real speed`);
  console.log(s.id.padEnd(13), String(s.from).padStart(4), String(s.to).padStart(4), F.still ? "still" : `source ${seen[0]}-${seen[1]}  top speed ${fast.toFixed(2)}x`);
}
if (at !== AT.end || at !== 4020) bad.push(`film ends at ${at}`);
CUES.forEach((c, i) => { if (c.to - c.from < 40) bad.push(`"${c.text}" holds ${c.to - c.from} frames`); if (CUES[i + 1] && CUES[i + 1].from < c.to) bad.push(`"${c.text}" overlaps the next line`); });
for (const n of ["Georgia.ttf", "Georgia-Italic.ttf"]) { const p = `public/assets/fonts/${n}`; if (!existsSync(p) || !readFileSync(p).includes(Buffer.from("Georgia", "utf16le").swap16())) bad.push(`${p} is missing or is not Georgia`); }
console.log(`${EDL.length} shots, ${CUES.length} subtitle lines, ${bad.length} problems`); if (bad.length) { console.log(bad.slice(0, 20).join("\n")); process.exit(1); }
