/** All sound is made in the browser, and only after the visitor turns it on. */
let ctx: AudioContext | null = null, out: GainNode | null = null, song = 0, on = false;
const heard = new Set<(v: boolean) => void>();
export const soundOn = () => on;
export const onSound = (f: (v: boolean) => void) => { heard.add(f); return () => { heard.delete(f); }; };

function bell(freq: number, at: number, length: number, volume: number) {
  if (!ctx || !out) return;
  for (const [k, v] of [[1, 1], [2, 0.32], [4.1, 0.1]] as const) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(volume * v, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + length / k ** 0.4);
    o.connect(g).connect(out); o.start(at); o.stop(at + length + 0.05);
  }
}
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
// "Silent Night", Franz Xaver Gruber, 1818. Public domain. [note, eighths]
const TUNE: [number, number][] = [[67,3],[69,1],[67,2],[64,6],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[71,6],[72,4],[72,2],[67,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[77,3],[74,1],[71,2],[72,6],[76,6],[72,2],[67,2],[64,2],[67,3],[65,1],[62,2],[60,12]];
const CHORDS = [48,48,48,48,55,55,48,48,53,53,48,48,53,53,48,48,55,55,48,48,48,55,48,48];
function play() {
  if (!ctx) return;
  const e = 0.31, start = ctx.currentTime + 0.15; let t = 0;
  for (const [m, d] of TUNE) { bell(hz(m + 12), start + t * e, 1.6 + d * 0.12, 0.085); t += d; }
  CHORDS.forEach((b, i) => { bell(hz(b), start + i * 6 * e, 2.4, 0.06); bell(hz(b + 7), start + (i * 6 + 2) * e, 1.8, 0.035); bell(hz(b + 16), start + (i * 6 + 4) * e, 1.8, 0.03); });
  song = window.setTimeout(play, (CHORDS.length * 6 * e + 1.5) * 1000);
}
export async function setSound(next: boolean) {
  on = next; clearTimeout(song);
  if (next) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination); await ctx.resume(); play(); }
  else { const c = ctx; ctx = out = null; await c?.close(); }
  heard.forEach((f) => f(on));
}
export function knockSound() {
  if (!ctx || !out) return;
  for (const d of [0, 0.26, 0.52]) for (const [f, v] of [[170, 0.8], [96, 0.7]] as const) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d;
    o.type = "triangle"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.09);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15); o.connect(g).connect(out); o.start(t); o.stop(t + 0.17);
  }
}
export const chime = (i = 0) => { if (ctx) bell(hz([84, 88, 91, 96][i % 4]!), ctx.currentTime, 1.4, 0.13); };
