// 128 BPM, locked so that a downbeat lands on the "slice" cut. Every musical hit and every camera landing reads from here.
export const FPS = 60, BPM = 128, ANCHOR = 3534, BEAT = (60 / BPM) * FPS; // 28.125 frames
/** Nearest eighth note, kept as an exact time. Never accumulate a rounded beat. */
export const on = (f: number, div = 2) => ANCHOR + (Math.round(((f - ANCHOR) * div) / BEAT) * BEAT) / div;
/** The same instant as a whole frame, for hard cuts. */
export const cut = (f: number, div = 2) => Math.round(on(f, div));
/** The film ends 486 frames after the first cake cut. SLICE = ANCHOR. */
export const END = ANCHOR + 486, BREATH = [ANCHOR - 166, ANCHOR - 139] as const, STORE = ANCHOR + 48, LOCKUP = ANCHOR + 336;
/** Where each recording starts, in film frames, and which seconds of it are used. Cuts fall in silence; nothing inside is altered. */
export const VO = {E: {file: "voE_smirk_2.mp3", from: 18, in: 0, out: 32.78}, F: {file: "voF_before.mp3", from: 2022, in: 0, out: 22.24}, D: {file: "voD1rest.mp3", from: ANCHOR - 144, in: 30, out: 33.2}};
export const CUTS = {painter: cut(595), painterBack: cut(717), art: cut(834), papers: cut(1087), man: cut(1537), planes: cut(1706), start: cut(2016), escape: cut(2303), sea: cut(2398), kitchen: cut(2472), queue: cut(2684), problems: cut(2944), experiences: cut(3018), question: cut(3226), breath: BREATH[0]};
