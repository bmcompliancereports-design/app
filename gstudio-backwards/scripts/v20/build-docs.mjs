// EDL, transitions, reference map and audio map, read from the same code that renders the film.
import {existsSync, readFileSync, writeFileSync} from "node:fs";
import {BPM, BEAT, ANCHOR, BREATH, CUTS, END, LOCKUP, STORE, VO} from "../../src/v20/grid.ts";
import {ART_AT, HITS} from "../../src/v20/scene.ts";
import {NEED_CUTS} from "../../src/v20/needs.ts";
const C = CUTS, r2 = (x) => +x.toFixed(4), json = (f, o) => writeFileSync(f, JSON.stringify(o, null, 1) + "\n");
const S = [
  [0, 18, "I", "Laptop, close", "GSTUDIO_v3.mp4"], [18, 46, "I", "Laptop, wide", "GSTUDIO_v3.mp4"], [46, 74, "I", "Hand, then zoom into the screen", "GSTUDIO_v3.mp4"], [74, C.painter, "I", "The site in a locked frame: room, spotlight, Templates are everywhere. Taste isn't. G. STUDIO", "CLIP_04.mov, flattened from the laptop screen; room plate from GSTUDIO_v3.mp4"],
  [C.painter, C.painterBack, "II", "Painter, side", "CLIP_01.mov"], [C.painterBack, C.art, "II", "Painter, back", "CLIP_02.mp4"],
  ...ART_AT.map((f, i) => [Math.round(f), Math.round(ART_AT[i + 1] ?? C.papers), "II", ["Anxiety", "Work in progress", "Figures in water", "How to kill a poet"][i], "ARTWORKS.mov"]),
  [C.papers, 1368, "II", "Flying papers find a pattern, move, climb", "writings.json, ICYMI.jpg, Cover-Ang-Saligan.jpg, AWARD.png"], [1368, C.man, "II", "First place, installation art", "AWARD.png"],
  [C.man, C.planes, "II", "The man behind G. Studio", "p1 portrait from the site, covers, artworks, essays"],
  [C.planes, C.start, "III", "Newsletters, infographic, flowchart, each while it is named", "ARTWORKS.mov, Cover-Ang-Saligan.jpg, ICYMI.jpg, infographic-approved.png, flowchart-approved.png"], [C.start, C.escape, "III", "A blank page becomes the red dot: what someone needs", "drawn"],
  [C.escape, C.sea, "IV", "Escape: Villa Solara, type off its picture", "Cover-Villa-Solara-StayDirect.png"], [C.sea, C.kitchen, "IV", "Escape: Pulo Sereno", "Cover-Pulo-Sereno.png, Pulo-Sereno-Showcase.mp4"], [C.kitchen, C.queue, "IV", "Kitchen: the dot is a plate", "Cover-BatchCraft.jpg, BatchCraft-Showcase.mp4"], [C.queue, C.problems, "IV", "Bago ka pa pumila: Project GABAY and a line of dots", "Cover-Project-GABAY.jpg"],
  [C.problems, C.experiences, "IV", "Different problems: BuildQuote taken apart", "Cover-BuildQuote.png"], [C.experiences, C.question, "IV", "Scattered works form G. from one viewpoint", "ten covers"], [C.question, BREATH[0], "IV", "The question, over his portrait; closes into the dot", "site portrait"],
  [...BREATH, "IV", "Breath: the dot alone, no music or effects", "drawn"], [BREATH[1], ANCHOR, "IV", "The cut line, drawn out of the dot", "drawn"],
  ...[0, 1, 2, 3].map((i) => [ANCHOR + 12 * i, ANCHOR + 12 + 12 * i, "V", `Ganache, framing ${i + 1}`, "Ganache-Macro.mp4"]), [STORE, LOCKUP, "V", "Mer-Nel's storefront", "CLIP_10.mp4"], [LOCKUP, END, "V", "Lockup", "gstudio-wordmark.svg"],
];
S.forEach((s, i) => { if (s[0] !== (i ? S[i - 1][1] : 0)) throw Error("gap at " + s[0]); }); if (S.at(-1)[1] !== END) throw Error("wrong end");
json("EDL_V20.json", {fps: 60, frames: END, size: "1080x1920", note: "In = first frame, out = exclusive.", events: S.map(([a, b, act, name, source], i) => ({n: i + 1, act, in: a, out: b, frames: b - a, name, source})), voice: Object.values(VO).map((v) => ({file: v.file, fromFrame: v.from, usedSeconds: [v.in, v.out]}))});
const cam = JSON.parse(readFileSync("qc/v20-camera.json", "utf8")), hard = [18, 46, 74, C.painter, C.painterBack, C.art, C.papers, C.man, C.planes, ...NEED_CUTS, ANCHOR, ANCHOR + 12, ANCHOR + 24, ANCHOR + 36, STORE];
json("TRANSITION_CONFIG_V20.json", {rule: "One continuous camera inside each act; hard cuts only where listed.", hardCuts: hard.map((f) => ({frame: f, beat: r2((f - ANCHOR) / BEAT)})), measured: cam});
json("REFERENCE_MOTION_MAP_V20.json", {disclosure: "References set framing, hierarchy and spatial arrangement. Stills cannot prove motion, so no fidelity to reference motion is claimed.", map: [
  {ref: "REF_01", used: "Cut order and tempo: tilted close-up, opposite tilt, hand, zoom through the keys, then a locked rounded window over its own darkened room", frames: "0-595"}, {ref: "founder doc reel", used: "One project per spoken line, a new background colour for each, sans captions with one italic word, works forming a G, red portrait for the question", frames: `${C.start}-${BREATH[0]}`}]});
json("AUDIO_MAP_V20.json", {bpm: BPM, framesPerBeat: BEAT, downbeatFrame: ANCHOR, rule: "Each beat comes from its absolute time and is rounded once.", beats: Array.from({length: Math.ceil(END / BEAT) + 1}, (_, i) => ANCHOR + (i - Math.floor(ANCHOR / BEAT)) * BEAT).filter((f) => f < END).map((f) => ({exact: r2(f), frame: Math.round(f)})), accents: HITS.map(r2), silence: {from: BREATH[0], to: BREATH[1], affects: "music and effects only"}, cakeCuts: {frames: [0, 12, 24, 36, 48].map((d) => ANCHOR + d), note: "12-frame cuts are faster than the grid; each has its own hit."}, measured: existsSync("qc/v20/beats.json") ? JSON.parse(readFileSync("qc/v20/beats.json", "utf8")) : null, loudness: JSON.parse(readFileSync("qc/v20/loudnorm-pass2.json", "utf8"))});
console.log(S.length, "events");
