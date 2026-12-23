// Every source this edit draws on, as measured with ffprobe. `first`/`last` bound the extracted source frames; nothing outside them can be shown.
export type SourceId = "open" | "c1" | "c2" | "studio" | "water" | "graphite" | "laptop" | "pulo" | "laundry" | "batch" | "kp" | "figures" | "villa";
type Source = {file: string; dir: string; w: number; h: number; fps: number; windows: [number, number][]; still?: boolean; whole?: boolean};
export const FOOTAGE: Record<SourceId, Source> = {
  open: {file: "opening edit (V22)", dir: "intermediates/seq/open", w: 1080, h: 1920, fps: 60, windows: [[1, 600]]},
  c1: {file: "CLIP_01 painter, front", dir: "intermediates/seq/c1", w: 720, h: 1280, fps: 80000 / 3361, windows: [[1, 176]]},
  c2: {file: "CLIP_02 painter, back", dir: "intermediates/seq/c2", w: 720, h: 1280, fps: 24, windows: [[1, 240]]},
  studio: {file: "Studio-Painters-3x4.mp4", dir: "intermediates/quiet/studio", w: 1080, h: 1440, fps: 30, windows: [[0, 299]]},
  water: {file: "Watercolor-Study-3x4-V2.mp4", dir: "intermediates/quiet/water", w: 1080, h: 1440, fps: 24, windows: [[0, 167]]},
  graphite: {file: "Graphite-Study.mp4", dir: "intermediates/quiet/graphite", w: 864, h: 1536, fps: 24, windows: [[0, 167]]},
  laptop: {file: "CLIP_04.mov", dir: "intermediates/quiet/laptop", w: 1080, h: 1920, fps: 60, windows: [[430, 466]]},
  pulo: {file: "Pulo-Sereno-Showcase.mp4", dir: "intermediates/q60/Pulo-Sereno", w: 1920, h: 1080, fps: 60, windows: [[0, 210], [636, 806]]},
  laundry: {file: "LaundryLane-Showcase.mp4", dir: "intermediates/q60/LaundryLane", w: 1920, h: 1080, fps: 60, windows: [[0, 216], [500, 696], [1110, 1300]]},
  batch: {file: "BatchCraft-Showcase.mp4", dir: "intermediates/q60/BatchCraft", w: 1920, h: 1080, fps: 60, windows: [[0, 200]]},
  // Small lettering doubles when neighbouring frames are dissolved during its push-in, so this one always shows a single whole frame.
  kp: {file: "KP-Quest-Showcase.mp4", dir: "intermediates/q60/KP-Quest", w: 1920, h: 1080, fps: 60, windows: [[144, 430]], whole: true},
  figures: {file: "founder artwork, figures in water", dir: "intermediates/v20b/art2.jpg", w: 1180, h: 1654, fps: 0, windows: [[0, 0]], still: true},
  villa: {file: "Cover-Villa-Solara-StayDirect.png", dir: "assets/covers/Cover-Villa-Solara-StayDirect.png", w: 1672, h: 941, fps: 0, windows: [[0, 0]], still: true},
};
