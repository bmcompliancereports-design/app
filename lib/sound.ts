import { CAROLS } from "./carols";
/** All sound is made in the browser, and never starts without the visitor's own press. */
let ctx: AudioContext | null = null, out: GainNode | null = null, loop = 0, next = 0, which = 0, on = false;
const heard = new Set<(v: boolean) => void>();
export const soundOn = () => on;
export const onSound = (f: (v: boolean) => void) => { heard.add(f); return () => { heard.delete(f); }; };
/** False once someone has muted the music on this device. */
export const wantsSound = () => { try { return localStorage.nmpMute !== "1"; } catch { return true; } };

function bell(freq: number, at: number, length: number, volume: number) {
  if (!ctx || !out) return;
  for (const [k, v] of [[1, 1], [2, 0.32], [4.1, 0.1]] as const) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(volume * v, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + length / k ** 0.4);
    o.connect(g).connect(out); o.start(at); o.stop(at + length + 0.05);
  }
}
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** Queues the next carol shortly before the current one ends. Runs on audio time, so a paused tab simply waits. */
function keepPlaying() {
  if (!ctx || ctx.currentTime < next - 1.5) return;
  const c = CAROLS[which++ % CAROLS.length]!, start = Math.max(next, ctx.currentTime + 0.1), e = c.eighth; let t = 0;
  for (const [m, d] of c.tune) { bell(hz(m + 12), start + t * e, 0.9 + d * e * 0.6, 0.085); t += d; }
  c.bass.forEach((b, i) => { for (let q = 0; q < c.bar; q += 2) bell(hz(q ? b + (q % 4 ? 12 : 7) : b), start + (c.pickup + i * c.bar + q) * e, q ? 0.9 : 1.6, q ? 0.028 : 0.06); });
  next = start + t * e + 1.6;
}
const visible = () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()); };
/** `chosen` is true when the visitor used the sound button, and is remembered. */
export async function setSound(want: boolean, chosen = false) {
  if (chosen) try { localStorage.nmpMute = want ? "0" : "1"; } catch { /* private mode */ }
  if (want === on) return;
  on = want; clearInterval(loop); document.removeEventListener("visibilitychange", visible);
  heard.forEach((f) => f(on));
  if (want) {
    try {
      ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); next = which = 0;
      await ctx.resume(); next = ctx.currentTime + 1.1; // let the knock be heard first
      keepPlaying(); loop = window.setInterval(keepPlaying, 500); document.addEventListener("visibilitychange", visible);
    } catch { on = false; ctx = out = null; heard.forEach((f) => f(false)); }
  } else { const c = ctx; ctx = out = null; await c?.close(); }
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
