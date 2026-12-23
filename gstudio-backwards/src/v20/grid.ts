// 128 BPM, locked so that a downbeat lands on the "slice" cut. Every musical hit and every camera landing reads from here.
export const FPS = 60, BPM = 128, ANCHOR = 4434, BEAT = (60 / BPM) * FPS; // 28.125 frames
/** Nearest eighth note, kept as an exact time. Never accumulate a rounded beat. */
export const on = (f: number, div = 2) => ANCHOR + (Math.round(((f - ANCHOR) * div) / BEAT) * BEAT) / div;
/** The same instant as a whole frame, for hard cuts. */
export const cut = (f: number, div = 2) => Math.round(on(f, div));
export const CUTS = {man: cut(159), words: cut(215), back: cut(328), painter: cut(677), painterBack: cut(1118)};
