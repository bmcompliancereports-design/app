import type {Curve, Transition} from "./motion";

export type Stack = "native" | "live" | "editorial" | "ui" | "dark" | "type" | "pause" | "lockup";
type Pair = readonly [number, number];
export type ShotSpec = {
  id: string; fromFrame: number; durationInFrames: number; asset: string | null; text?: string;
  layerStack: Stack; transition: Transition; transitionFrames: number;
  scale: Pair; x: Pair; y: Pair; ease: Curve; anchor: Pair | null; sfx: string | null;
};
type Opt = Partial<Pick<ShotSpec, "scale" | "x" | "y" | "sfx" | "text">>;
const s = (id: string, fromFrame: number, durationInFrames: number, asset: string | null, layerStack: Stack,
  transition: Transition, transitionFrames: number, ease: Curve, anchor: Pair | null, o: Opt = {}): ShotSpec => ({
  id, fromFrame, durationInFrames, asset, layerStack, transition, transitionFrames, ease, anchor,
  scale: [1, 1], x: [0, 0], y: [0, 0], sfx: null, ...o,
});
const C = (n: string) => `covers/Cover-${n}`;
const V = (n: string) => `showcase/${n}`;

export const SHOTS: readonly ShotSpec[] = [
  s("A01_OPENING", 0, 676, "opening/clip01_gstudio_v3.mp4", "native", "CUT", 0, "drift", [0.5, 0.5]),
  s("A02_PAINTER_SIDE", 676, 442, "opening/clip02_painter_side.mov", "live", "CUT", 0, "drift", [0.55, 0.45], {sfx: "brush-drag"}),
  s("A03_PAINTER_BACK", 1118, 600, "opening/clip03_painter_back.mp4", "live", "CUT", 0, "drift", [0.5, 0.46], {scale: [1.07, 1.07], x: [-10.8, -10.8], y: [-19.2, -19.2]}),
  s("A04_WRITTEN_WORD_FAST", 1718, 81, V("WRITTEN_WORD_Doomsday_Fast_Cut.mov"), "native", "CUT", 0, "drift", [0.5, 0.48], {sfx: "paper-rustle"}),
  s("A05_NEWSLETTER", 1799, 55, C("Ang-Saligan.jpg"), "editorial", "CARD", 18, "snap", [0.18, 0.35], {scale: [1.04, 1]}),
  s("A06_INFOGRAPHIC", 1854, 80, "editorial/infographic-approved.png", "editorial", "TOP", 16, "drift", [0.5, 0.4], {scale: [1, 1.015], y: [0, -12], sfx: "paper-rustle"}),
  s("A07_FLOWCHART", 1934, 75, "editorial/flowchart-approved.png", "editorial", "LEFT", 16, "mask", [0.5, 0.5]),
  s("A08_GABAY_PUBLIC", 2009, 204, C("Project-GABAY.jpg"), "ui", "CUT", 0, "drift", [0.2, 0.38], {scale: [1, 1.035], y: [0, -14]}),
  s("A09_BANTAY_PUBLIC", 2213, 146, C("Project-BANTAY.jpg"), "ui", "RIGHT", 14, "snap", [0.2, 0.38], {scale: [1.015, 1]}),
  s("A10_GABAY_NAV", 2359, 103, C("Project-GABAY.jpg"), "ui", "BOTTOM", 18, "drift", [0.5, 0.5], {scale: [1, 1.02], y: [0, -16]}),
  s("A11_WRITTEN_WORD", 2462, 138, V("G_STUDIO_WRITTEN_WORD_V3.mov"), "native", "CUT", 0, "drift", [0.5, 0.5], {sfx: "paper-rustle"}),
  s("A12_GABAY_SERVICE", 2600, 148, C("Project-GABAY.jpg"), "ui", "LEFT", 16, "drift", [0.5, 0.44], {scale: [1, 1.025], y: [0, -10]}),
  s("A13_BANTAY_SERVICE", 2748, 188, C("Project-BANTAY.jpg"), "ui", "CUT", 0, "drift", [0.5, 0.44]),
  s("A14_PUBLIC_BREATH", 2936, 99, null, "pause", "CUT", 0, "drift", null),
  s("A15_ATELIER", 3035, 72, C("AtelierBook.jpg"), "ui", "BOTTOM", 18, "drift", [0.5, 0.4], {scale: [1, 1.025], y: [0, -12], sfx: "paper-rustle"}),
  s("A16_MEMBER_CIRCLE", 3107, 72, C("MemberCircle.jpg"), "ui", "CARD", 18, "snap", [0.5, 0.4], {scale: [0.98, 1], x: [48, 0]}),
  s("A17_KP_MOTION", 3179, 78, V("KP-Quest-Showcase.mp4"), "native", "CUT", 0, "drift", [0.5, 0.5], {sfx: "ui-click"}),
  s("A18_JUKEBOX", 3257, 72, C("Jukebox.jpg"), "ui", "RIGHT", 14, "snap", [0.5, 0.45], {scale: [1.02, 1]}),
  s("A19_KP_HERO", 3329, 98, C("KP-Quest.png"), "ui", "CUT", 0, "drift", [0.5, 0.46], {scale: [1, 1.025], y: [0, -10]}),
  s("A20_VILLA_SOLARA", 3427, 101, C("Villa-Solara-StayDirect.png"), "ui", "BOTTOM", 18, "drift", [0.5, 0.48], {scale: [1, 1.025]}),
  s("A21_PULO_HERO", 3528, 72, C("Pulo-Sereno.png"), "ui", "CUT", 0, "drift", [0.5, 0.48], {scale: [1, 1.02]}),
  s("A22_PULO_MOTION", 3600, 84, V("Pulo-Sereno-Showcase.mp4"), "native", "CUT", 0, "drift", [0.5, 0.48]),
  s("A23_BUILDQUOTE_01", 3684, 65, C("BuildQuote.png"), "dark", "DARK_HERO", 18, "snap", [0.5, 0.42], {scale: [1.025, 1], sfx: "sub-thud"}),
  s("A24_BATCHCRAFT_MOTION", 3749, 43, V("BatchCraft-Showcase.mp4"), "native", "CUT", 0, "drift", [0.5, 0.42], {sfx: "ui-click"}),
  s("A25_LAUNDRY_MOTION", 3792, 30, V("LaundryLane-Showcase.mp4"), "native", "CUT", 0, "drift", [0.5, 0.42]),
  s("A26_GABAY_ANSWER", 3822, 36, C("Project-GABAY.jpg"), "ui", "LEFT", 12, "mask", [0.22, 0.42]),
  s("A27_BANTAY_ANSWER", 3858, 36, C("Project-BANTAY.jpg"), "ui", "CUT", 0, "drift", [0.22, 0.42]),
  s("A28_SALIGAN_ANSWER", 3894, 47, C("Ang-Saligan.jpg"), "editorial", "DIAGONAL", 14, "drift", [0.22, 0.42], {scale: [1, 1.015], sfx: "paper-rustle"}),
  s("A29_BUILDQUOTE_02", 3941, 109, C("BuildQuote.png"), "dark", "DARK_HERO", 18, "drift", [0.5, 0.42], {scale: [1, 1.035], y: [0, -12], sfx: "sub-thud"}),
  s("A30_BATCHCRAFT_HERO", 4050, 84, C("BatchCraft.jpg"), "dark", "SPLIT", 20, "drift", [0.5, 0.42], {scale: [1, 1.02]}),
  s("A31_LAUNDRY_HERO", 4134, 86, C("LaundryLane.jpg"), "ui", "CUT", 0, "settle", [0.5, 0.42], {scale: [1.025, 1], x: [-12, 0]}),
  s("A32_BACKWARDS", 4220, 48, null, "type", "TYPE", 18, "snap", [0.5, 0.5], {text: "BACKWARDS.", sfx: "sub-thud"}),
  s("A33_BREATH", 4268, 27, null, "pause", "CUT", 0, "drift", null),
  s("A34_ANTICIPATION", 4295, 139, null, "pause", "CUT", 0, "drift", null),
  s("A35_GANACHE_MACRO", 4434, 96, V("Ganache-Macro.mp4"), "native", "CUT", 0, "drift", [0.5, 0.5], {sfx: "ganache-pour"}),
  s("A36_GANACHE_FLASH", 4530, 72, V("Ganache-Flash.mp4"), "native", "CUT", 0, "drift", [0.5, 0.5]),
  s("A37_MERNELS_HERO", 4602, 168, C("Mer-Nels.jpg"), "ui", "LEFT", 24, "drift", [0.5, 0.48], {scale: [1, 1.025]}),
  s("A38_STUDIO_LOCKUP", 4770, 150, "brand/gstudio-wordmark.svg", "lockup", "TYPE", 18, "snap", [0.5, 0.5], {sfx: "resolve-chord"}),
];
