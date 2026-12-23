// node scripts/render-stills.mjs [--draft] [--mid] [--frames=1,2,3]
// Renders inspection frames, builds 270x480 contact sheets, and re-renders a sample to prove determinism.
import {bundle} from "@remotion/bundler";
import {openBrowser, renderStill, selectComposition} from "@remotion/renderer";
import {existsSync, mkdirSync, rmSync, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {MASTER_V11 as M, SHOTS, run} from "./shared.mjs";
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}`));
const draft = Boolean(arg("draft"));
const mids = SHOTS.map((s) => s.fromFrame + Math.floor(s.durationInFrames / 2));
const PROTECTED = [0, 29, 85, 174, 674, 675, 676, 677, 678, 1116, 1117, 1118, 1119, 1120, 1268, 1418, 1568, 1717, 1718, 1799, 1854, 1934, 2009, 2213, 2359, 2462, 2600, 2748, 2936, 3035, 3425, 3426, 3427, 3445, 3477, 3527, 3528, 3682, 3683, 3684, 3702, 3716, 3748, 3749, 3792, 3822, 3858, 3894, 3939, 3940, 3941, 3959, 3995, 4049, 4050, 4134, 4218, 4219, 4220, 4238, 4267, 4268, 4294, 4295, 4432, 4433, 4434, 4435, 4436, 4482, 4529, 4530, 4566, 4601, 4602, 4626, 4686, 4769, 4770, 4788, 4796, 4919];
// Three frames into and out of every animated entrance.
const masks = SHOTS.filter((s) => s.transitionFrames).flatMap((s) => [s.fromFrame + Math.round(s.transitionFrames / 2), s.fromFrame + s.transitionFrames]);
const picked = arg("frames=")?.split("=")[1].split(",").map(Number);
const frames = [...new Set(picked ?? (arg("mid") ? mids : [...mids, ...PROTECTED, ...masks]))].sort((a, b) => a - b);

const comp = arg("comp=")?.split("=")[1] ?? M.id;
const dir = arg("dir=")?.split("=")[1] ?? (comp === M.id ? "qc/stills" : `qc/stills-${comp.toLowerCase()}`);
if (!picked) rmSync(dir, {recursive: true, force: true});
mkdirSync(dir, {recursive: true});
const exe = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell";
const browserExecutable = existsSync(exe) ? exe : null;
const serveUrl = await bundle({entryPoint: "src/index.ts"});
const inputProps = {draft};
const composition = await selectComposition({serveUrl, id: comp, inputProps, browserExecutable});
const chromiumOptions = {gl: "swangle"};
const browser = await openBrowser("chrome", {browserExecutable, chromiumOptions});
const still = (frame, output) => renderStill({serveUrl, composition, inputProps, frame, output, imageFormat: "png", puppeteerInstance: browser, browserExecutable});
const pool = async (items, fn) => { const q = [...items]; await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) await fn(q.shift()); })); };
const path = (f) => `${dir}/f${String(f).padStart(4, "0")}.png`;
await pool(frames, (f) => still(f, path(f)));

const pixels = (p) => createHash("sha256").update(run("ffmpeg", ["-v", "error", "-i", p, "-f", "md5", "-"])).digest("hex");
const sample = frames.filter((_, i) => i % Math.ceil(frames.length / 12) === 0);
const repeat = {};
await pool(sample, async (f) => { const t = `work/repeat-${f}.png`; await still(f, t); repeat[f] = pixels(t) === pixels(path(f)); rmSync(t); });
await browser.close({silent: true});
const same = Object.values(repeat).every(Boolean);
if (!picked) writeFileSync("qc/stills-report.json", JSON.stringify({draft, frames: frames.length, repeatRenderIdentical: same, repeat}, null, 1) + "\n");

const per = 24;
for (let i = 0; i * per < frames.length; i++) {
  const list = frames.slice(i * per, (i + 1) * per);
  writeFileSync("work/sheet.txt", list.map((f) => `file '${process.cwd()}/${path(f)}'\nduration 1`).join("\n"));
  run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "work/sheet.txt", "-vf", `scale=270:480,pad=276:486:3:3:color=0x444444,tile=8x3`, "-frames:v", "1", `${dir}/sheet_${i + 1}.jpg`]);
  console.log(`sheet_${i + 1}: ${list.join(" ")}`);
}
console.log(`repeat render identical: ${same}`);
if (!same) process.exit(1);
