/* The book: one 28 px sheet, two papers, four movements. Every scene is built from this file. */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';

export const U = 28;                          // baseline unit
export const CARBON = '#050505', IVORY = '#F1EDE5', RED = '#C8202F';
export const X0 = 64, X1 = 1016;              // text block: 34 units, centred by the 8 px register offset
export const Y0 = 6 * U, Y1 = 50 * U;         // plate: 168 → 1400 (44 units)
export const CAP = 52 * U;                    // caption baseline 1456

export const PAGE = Easing.bezier(0.85, 0, 0.15, 1), RAZOR = Easing.bezier(0.7, 0, 0.3, 1);
/** progress 0→1 completing on frame start+dur (local frame `start` is the last frame at 0) */
export const prog = (f: number, start: number, dur: number, e = PAGE) => e(Math.min(1, Math.max(0, (f - start) / dur)));
export const fours = (f: number) => Math.floor(f / 4);       // captured movement: 15 fps
/** register drift: 4 px ↔ 8 px every 24 frames, x only */
export const register = (f: number) => { const c = Math.floor(f / 24), p = PAGE((f % 24) / 24); return c % 2 ? 8 - 4 * p : 4 + 4 * p; };

/* ---------- type ---------- */
const FACES: [string, string][] = [['SerifDisplay', 'SerifDisplay'], ['SerifText', 'SerifText'], ['SerifTextItalic', 'SerifTextItalic'], ['ArchivoText', 'ArchivoText']];
let loaded = false;
export const Fonts: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [ok, set] = useState(loaded); const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all(FACES.map(async ([n, file]) => { const ff = new FontFace(n, `url(${staticFile(`fonts/${file}.woff2`)})`); await ff.load(); (document.fonts as any).add(ff); }))
    .then(() => { loaded = true; set(true); continueRender(h); }); }, [h]);
  return ok ? <>{children}</> : null;
};
let ctx: CanvasRenderingContext2D | null = null;
export const measure = (t: string, font: string, size: number, em = 0) => {
  ctx = ctx ?? document.createElement('canvas').getContext('2d')!; ctx.font = `${size}px ${font}`; return ctx.measureText(t).width + em * size * t.length;
};
export type Run = {t: string; font?: string; color?: string};
/** One masked run of type on an exact baseline. Opacity is always 1; it rises 115%→0 behind its own baseline mask. */
export const Line: React.FC<{runs: Run[]; x: number; base: number; size: number; in_?: number; out?: number; dur?: number; track?: boolean; em?: number; breathe?: number; color: string; font?: string}> =
({runs, x, base, size, in_ = -99, out = 1e6, dur = 11, track, em = 0, breathe, color, font = 'SerifDisplay'}) => {
  const f = useCurrentFrame(); if (f < in_ || f >= out + 7) return null;
  const p = prog(f, in_, dur), q = prog(f, out, 7);
  const asc = Math.round(size * 0.98), h = Math.round(size * 1.3);
  const b = breathe !== undefined && f > breathe && f < breathe + 16 ? Math.sin(Math.PI * (f - breathe) / 16) * 0.02 * size * 1.1 : 0;
  const ls = track ? 0.8 + (0.02 - 0.8) * p : em;
  let dx = 0;
  return <div style={{position: 'absolute', left: x - 12, top: base - asc, width: 1200, height: h, overflow: 'hidden'}}>
    <svg width={1200} height={h} style={{position: 'absolute', transform: `translateY(${(1 - p) * 115 - q * 115}%)`, overflow: 'visible'}}>
      {runs.map((r, i) => { const ff = r.font ?? font, at = dx; dx += measure(r.t, ff, size, ls);
        return <text key={i} x={12 + at} y={asc + b} fontFamily={ff} fontSize={size} letterSpacing={ls * size} fill={r.color ?? color} style={{whiteSpace: 'pre'}}>{r.t}</text>; })}
    </svg></div>;
};
/** Words arriving one by one on a shared baseline, each with tracking 0.8em → 0.02em */
export const Words: React.FC<{words: [string, number][]; base: number; size?: number; color: string; out?: number; breathe?: number; x?: number}> = ({words, base, size = 96, color, out, breathe, x = X0}) => {
  let at = x; return <>{words.map(([w, s], i) => { const px = at; at += measure(w + ' ', 'SerifDisplay', size, 0.02); return <Line key={i} runs={[{t: w}]} x={px} base={base} size={size} in_={s} out={out} dur={10} track breathe={breathe} color={color} />; })}</>;
};

/* ---------- paper ---------- */
export const Rules: React.FC<{ink: string; field?: boolean; cols?: number[]; drawAt?: number; rows?: number[]; feed?: number}> = ({ink, field, cols = [2, 36], drawAt, rows = [6, 50], feed = 0}) => {
  const f = useCurrentFrame(), t = register(f); const a = ink === IVORY ? 0.2 : 0.17;
  return <div style={{position: 'absolute', inset: 0, transform: `translateX(${t}px)`}}>
    {field && <div style={{position: 'absolute', left: 0, top: Y0, width: 1080, height: Y1 - Y0 + 1, overflow: 'hidden'}}><div style={{position: 'absolute', inset: 0, transform: `translateY(${-Y0 - (((feed % U) + U) % U)}px)`}}>{Array.from({length: 46}, (_, i) => i + 6).map(i => { const p = drawAt === undefined ? 1 : prog(f, drawAt + (50 - i) * 0.22, 14);
      return <div key={i} style={{position: 'absolute', left: 2 * U, top: i * U, width: 34 * U * p, height: 1, background: ink, opacity: a * 0.8}} />; })}</div></div>}
    {rows.map(r => <div key={'r' + r} style={{position: 'absolute', left: -20, top: r * U, width: 1120, height: 1, background: ink, opacity: a}} />)}
    {cols.map(c => <div key={'c' + c} style={{position: 'absolute', left: c * U, top: 0, width: 1, height: 1920, background: ink, opacity: a}} />)}
  </div>;
};
export const Page: React.FC<{bg: string; children: React.ReactNode}> = ({bg, children}) => <AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>{children}</AbsoluteFill>;
/** 4.5 % grain, refreshed every 2 frames. Captured hand-work only. */
export const Grain = () => { const k = Math.floor(useCurrentFrame() / 2); return <div style={{position: 'absolute', inset: 0, backgroundImage: `url(${staticFile(`grain${k % 4}.png`)})`, backgroundPosition: `${(k * 197) % 512}px ${(k * 311) % 512}px`, opacity: 0.5}} />; };

/* ---------- movement ---------- */
/** Counter-motion settle: window travels up 48→0 while its contents pull back 1.10→1.02, 18 frames. Clipped to its own cell so it never touches the caption. */
export const Plate: React.FC<{at: number; x?: number; y?: number; w?: number; h?: number; settle?: boolean; children: React.ReactNode; origin?: string}> = ({at, x = X0, y = Y0, w = X1 - X0, h = Y1 - Y0, settle = true, children, origin = '50% 50%'}) => {
  const p = settle ? prog(useCurrentFrame(), at, 18) : 1;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${48 * (1 - p)}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.1 - 0.08 * p})`, transformOrigin: origin}}>{children}</div>
    </div></div>;
};
export const Pic: React.FC<{src: string; pos?: string}> = ({src, pos = '50% 50%'}) => <Img src={staticFile(src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />;
export const Seq: React.FC<{dir: string; i: number; n: number; pos?: string}> = ({dir, i, n, pos}) => <Pic src={`${dir}/${String(Math.max(0, Math.min(n - 1, i))).padStart(3, '0')}.jpg`} pos={pos} />;
/** Vertical razor: 6 frames, right → left, 2 px leading edge */
export const Razor: React.FC<{at: number; edge: string; children: React.ReactNode; w?: number; h?: number}> = ({at, edge, children, w = 1080, h = 1920}) => {
  const f = useCurrentFrame(); if (f < at) return null; const p = prog(f, at - 1, 6, RAZOR), vis = Math.round(w * p);
  return <div style={{position: 'absolute', right: 0, top: 0, width: vis, height: h, overflow: 'hidden', borderLeft: p < 1 ? `2px solid ${edge}` : undefined, boxSizing: 'border-box'}}>
    <div style={{position: 'absolute', right: 0, top: 0, width: w, height: h}}>{children}</div></div>;
};
