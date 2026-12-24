/* The book: one 28 px sheet, two papers, four movements. Every scene is built from this file. */
import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile} from 'remotion';

/** Every scene reads its time here: f = its own frame, t = the frame of the finished cut. Both can lie between two frames, which is what the motion blur is made from. */
export const Clock = createContext({f: 0, t: 0});
export const useCurrentFrame = () => useContext(Clock).f;
export const useCut = () => useContext(Clock).t;

export const U = 28;                          // baseline unit
export const CARBON = '#050505', IVORY = '#F4F4F2', VERMILION = '#E03A1E', VERMILION_DEEP = '#B02A12';   // deep: same hue, for the photographed sketchbook only
export const X0 = 64, X1 = 1016;              // text block: 34 units, centred by the 8 px register offset
export const DROP = 4;                        // whole layout sits 4 units (112 px) lower: 280 px above, about 340 px below
export const Y0 = (6 + DROP) * U, Y1 = (50 + DROP) * U;   // plate: 280 → 1512 (44 units)
export const CAP = (52 + DROP) * U;           // caption baseline 1568
export const MID = (X0 + X1) / 2;             // everything in the script is centred here

export const PAGE = Easing.bezier(0.85, 0, 0.15, 1), GEO = Easing.bezier(0.7, 0, 0.3, 1), RAZOR = GEO, SETTLE = Easing.bezier(0.22, 1, 0.36, 1);
/** progress 0→1 completing on frame start+dur (local frame `start` is the last frame at 0) */
export const prog = (f: number, start: number, dur: number, e = PAGE) => e(Math.min(1, Math.max(0, (f - start) / dur)));
export const fours = (f: number) => Math.floor(f / 4);       // captured movement: 15 fps
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export type Rect = [number, number, number, number];           // x, y, w, h on the film frame
export const mixRect = (a: Rect, b: Rect, p: number) => a.map((v, i) => mix(v, b[i], p)) as Rect;
/** Shows its children through a window on the frame. The children keep film coordinates, so a moving window never drags what is behind it. */
export const Win: React.FC<{r: Rect; children: React.ReactNode}> = ({r: [x, y, w, h], children}) => w <= 0 || h <= 0 ? null :
  <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${x}px ${y}px, ${x + w}px ${y}px, ${x + w}px ${y + h}px, ${x}px ${y + h}px)`}}>{children}</div>;

/* ---------- type ---------- */
const FACES: [string, string][] = ['ScriptDisplay', 'ScriptDisplayStress', 'ScriptText', 'ScriptTextStress', 'ArchivoText'].map(n => [n, n]);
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
/** `stress`: a word that carries weight. Bold italic, vermilion. */
export type Run = {t: string; stress?: boolean};
type Face = 'ScriptText' | 'ScriptDisplay' | 'ArchivoText';
const face = (r: Run, f: Face) => (r.stress ? `${f}Stress` : f);
export const runWidth = (runs: Run[], font: Face, size: number, em = 0) => runs.reduce((w, r) => w + measure(r.t, face(r, font), size, em), 0) - em * size;
/** One masked run of type on an exact baseline. Opacity is always 1; it rises 115%→0 behind its own baseline mask. Centred unless `x` is given. */
export const Line: React.FC<{runs: Run[]; x?: number; base: number; size: number; in_?: number; out?: number; dur?: number; track?: boolean; em?: number; color: string; stress?: string; font?: Face}> =
({runs, x, base, size, in_ = -99, out = 1e6, dur = 11, track, em = 0, color, stress = VERMILION, font = 'ScriptDisplay'}) => {
  const f = useCurrentFrame(); if (f < in_ || f >= out + 7) return null;
  const p = prog(f, in_, dur), q = prog(f, out, 7);
  const asc = Math.round(size * 0.98), h = Math.round(size * 1.3), left = x ?? MID - runWidth(runs, font, size, em) / 2;
  const ls = track ? mix(0.22, 0.02, p) : em;
  let dx = 0;
  return <div style={{position: 'absolute', left: left - 12, top: base - asc, width: 1200, height: h, overflow: 'hidden'}}>
    <svg width={1200} height={h} style={{position: 'absolute', transform: `translateY(${(1 - p) * 115 - q * 115}%)`, overflow: 'visible'}}>
      {runs.map((r, i) => { const ff = face(r, font), at = dx; dx += measure(r.t, ff, size, ls);
        return <text key={i} x={12 + at} y={asc} fontFamily={ff} fontSize={size} letterSpacing={ls * size} fill={r.stress ? stress : color} style={{whiteSpace: 'pre'}}>{r.t}</text>; })}
    </svg></div>;
};
/** A centred line whose words arrive one by one, each with tracking 0.22em → 0.02em. The line is centred on its finished width, so nothing shifts as words land. */
export const Words: React.FC<{words: [string, number, boolean?][]; base: number; size?: number; color: string; out?: number}> = ({words, base, size = 96, color, out}) => {
  const runs: Run[] = words.map(([w, , s], i) => ({t: i < words.length - 1 && words[i + 1][0] !== '.' ? w + ' ' : w, stress: s}));
  let at = MID - runWidth(runs, 'ScriptDisplay', size, 0.02) / 2;
  return <>{words.map(([w, s, st], i) => { const px = at; at += measure(runs[i].t, face(runs[i], 'ScriptDisplay'), size, 0.02);
    return <Line key={i} runs={[{t: w, stress: st}]} x={px} base={base} size={size} in_={s} out={out} dur={10} track color={color} />; })}</>;
};

/* ---------- paper ---------- */
export const Rules: React.FC<{ink: string; field?: boolean; cols?: number[]; drawAt?: number; rows?: number[]; feed?: number}> = ({ink, field, cols = [2, 36], drawAt, rows = [6 + DROP, 50 + DROP], feed = 0}) => {
  const f = useCurrentFrame(), t = 8; const a = ink === IVORY ? 0.2 : 0.17;
  return <div style={{position: 'absolute', inset: 0, transform: `translateX(${t}px)`}}>
    {field && <div style={{position: 'absolute', left: 0, top: Y0, width: 1080, height: Y1 - Y0 + 1, overflow: 'hidden'}}><div style={{position: 'absolute', inset: 0, transform: `translateY(${-Y0 - (((feed % U) + U) % U)}px)`}}>{Array.from({length: 46}, (_, i) => i + 6 + DROP).map(i => { const p = drawAt === undefined ? 1 : prog(f, drawAt + (50 + DROP - i) * 0.22, 14);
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
