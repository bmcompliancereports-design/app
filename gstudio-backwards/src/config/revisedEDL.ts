// The whole film as one list. `to` is exclusive; each shot starts where the last one ended. `src` maps film frames to source frames: [film, source], [film, source]...
import type {SourceId} from "./verifiedFootageMap.ts";
const ANCHOR = 3534, BEAT = 28.125;
/** Nearest eighth note of the V22 score, measured back from the cake cut. */
const beat = (f: number) => Math.round(ANCHOR + (Math.round(((f - ANCHOR) * 2) / BEAT) * BEAT) / 2);
/** The cut that carries the film: mid-turn, on "different tools". Placed by the body, not by the beat. */
export const TURN = 977;
const A = {
  painterFront: 595, painterBack: 717, easel: 834, pulo: TURN, figures: beat(1194), graphite: beat(1351), laundry: beat(1543), marquee: beat(1768), steps: beat(1900),
  stillness: beat(2016), villa: beat(2200), water: beat(2444), batch: beat(2540), kp: beat(2740), turtle: beat(2944), light: beat(3105), dark: beat(3380), cake: 3534, store: 3582, lockup: 3870, end: 4020,
};
export const AT = A;
export type Act = "Observation" | "Translation" | "Application" | "Resolution";
export type Shot = {id: string; act: Act; from: number; to: number; source?: SourceId; src?: [number, number][]; why: string};
const real = (from: number, to: number, first: number, fps: number): [number, number][] => [[from, first], [to, first + ((to - from) * fps) / 60]];
export const EDL: Shot[] = [
  {id: "opening", act: "Observation", from: 0, to: A.painterFront, source: "open", src: real(0, A.painterFront, 1, 60), why: "The dark studio, kept from V22."},
  {id: "painterFront", act: "Observation", from: A.painterFront, to: A.painterBack, source: "c1", src: real(A.painterFront, A.painterBack, 1, 80000 / 3361), why: "Kept from V22."},
  {id: "painterBack", act: "Observation", from: A.painterBack, to: A.easel, source: "c2", src: real(A.painterBack, A.easel, 1, 24), why: "Kept from V22."},
  {id: "easel", act: "Translation", from: A.easel, to: A.pulo, source: "studio", src: real(A.easel, A.pulo, 127, 30), why: "He works, lowers the knife and starts to turn away. The painted figure glows on a dark ground."},
  {id: "pulo", act: "Translation", from: A.pulo, to: A.figures, source: "pulo", src: [[A.pulo, 4], [A.figures, 203]], why: "The island takes the place of the painted figure. The title writes itself where the man stood."},
  {id: "figures", act: "Translation", from: A.figures, to: A.graphite, source: "figures", src: [[A.figures, 0], [A.graphite, 0]], why: "His own drawing: dark bodies in pale water, the island's inverse."},
  {id: "graphite", act: "Translation", from: A.graphite, to: A.laundry, source: "graphite", src: real(A.graphite, A.laundry, 60, 24), why: "One stroke at a time, on a page left mostly empty."},
  {id: "laundry", act: "Application", from: A.laundry, to: A.marquee, source: "laundry", src: [[A.laundry, 4], [A.marquee, 212]], why: "Headline, space, figure. The view travels sideways once and stops."},
  {id: "marquee", act: "Application", from: A.marquee, to: A.steps, source: "laundry", src: real(A.marquee, A.steps, 1130, 60), why: "The site's own sideways movement carries on from the last one."},
  {id: "steps", act: "Application", from: A.steps, to: A.stillness, source: "laundry", src: [[A.steps, 520], [A.stillness, 620]], why: "Numbered lines, ruled and spaced: print order on a screen."},
  {id: "stillness", act: "Application", from: A.stillness, to: A.villa, source: "studio", src: real(A.stillness, A.villa, 199, 30), why: "The turn that was cut at 977 is allowed to finish. He stands and looks."},
  {id: "villa", act: "Application", from: A.villa, to: A.water, source: "villa", src: [[A.villa, 0], [A.water, 0]], why: "From the open gate to the whole page."},
  {id: "water", act: "Application", from: A.water, to: A.batch, source: "water", src: real(A.water, A.batch, 60, 24), why: "Warm diagonal on deep blue."},
  {id: "batch", act: "Application", from: A.batch, to: A.kp, source: "batch", src: [[A.batch, 4], [A.kp, 192]], why: "The same warm diagonal on deep blue, now a plate; then the name it belongs to."},
  {id: "kp", act: "Application", from: A.kp, to: A.turtle, source: "kp", src: [[A.kp, 196], [A.turtle, 416]], why: "The hall parts along its own centre line and the room comes to rest."},
  {id: "turtle", act: "Application", from: A.turtle, to: A.light, source: "pulo", src: [[A.turtle, 646], [A.light, 800]], why: "One nearly still hold."},
  {id: "light", act: "Application", from: A.light, to: A.dark, source: "studio", src: real(A.light, A.dark, 0, 30), why: "Back to the painted figure, close, while the knife adds light."},
  {id: "dark", act: "Resolution", from: A.dark, to: A.cake, source: "laptop", src: [[A.dark, 432], [A.dark + 12, 444], [A.dark + 24, 456], [A.dark + 36, 466], [A.cake, 466]], why: "The screen from the opening, switched off. Nothing gives the next work away."},
  {id: "finale", act: "Resolution", from: A.cake, to: A.end, why: "Cake, storefront and closing, kept from V22."},
];
export const shotAt = (f: number) => EDL.find((s) => f >= s.from && f < s.to)!;
