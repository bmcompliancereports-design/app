import React from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {ALABASTER, OBSIDIAN, SERIF, VERMILION, overshoot, primary, tw} from './theme';

export const GRADE = 'contrast(1.08) saturate(0.86)';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Grain: React.FC = () => {
  const step = Math.floor(useCurrentFrame() / 2);
  const x = Math.floor(random(`gx${step}`) * 540);
  const y = Math.floor(random(`gy${step}`) * 540);
  // All tiles stay mounted so a refresh never waits on an image load.
  return (
    <AbsoluteFill style={{opacity: 0.045, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      {new Array(8).fill(0).map((_, i) => (
        <Img key={i} src={staticFile(`grain/${i}.png`)} style={{position: 'absolute', width: 1, height: 1, visibility: 'hidden'}} />
      ))}
      <AbsoluteFill style={{backgroundImage: `url(${staticFile(`grain/${step % 8}.png`)})`, backgroundPosition: `${x}px ${y}px`}} />
    </AbsoluteFill>
  );
};

/** One line rising from behind its own baseline. No opacity. */
export const Mask: React.FC<{at: number; out?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, out, style, children}) => {
  const f = useCurrentFrame();
  const y = f < at ? 115 : out !== undefined && f >= out ? tw(f, out, 12, 0, -115, (t) => t * t * t) : tw(f, at, 14, 115, 0);
  return (
    <div style={{overflow: 'hidden', padding: '0.06em 0 0.24em', marginBottom: '-0.24em', whiteSpace: 'nowrap', ...style}}>
      <div style={{transform: `translateY(${y}%)`}}>{children}</div>
    </div>
  );
};

/** Subtitle, one line, locked at y=1370. `*word*` sets vermilion italic. */
export const Sub: React.FC<{text: string; at: number; until: number; color?: string; accent?: string}> = ({text, at, until, color = ALABASTER, accent = VERMILION}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  return (
    <div style={{position: 'absolute', top: 1370, left: 0, width: 1080, textAlign: 'center', fontFamily: SERIF, fontSize: 40, lineHeight: '48px', color}}>
      <Mask at={at}>
        {text.split('*').map((part, i) => (i % 2 ? <em key={i} style={{color: accent}}>{part}</em> : <span key={i}>{part}</span>))}
      </Mask>
    </div>
  );
};

const blade = Easing.bezier(0.6, 0, 0.2, 1);
/** Primitive A: the diagonal shear, top-right to bottom-left. */
export const Shear: React.FC<{edge?: string; scaleIn?: boolean; ground?: string; children: React.ReactNode}> = ({edge = VERMILION, scaleIn = true, ground = OBSIDIAN, children}) => {
  const f = useCurrentFrame();
  const D = 22;
  const SLANT = 620; // horizontal run of the cut across the full height
  const travel = 1080 + SLANT + 80;
  // The blade runs past its mark for two frames, then the spring pulls it back.
  const sweep = f < D - 2 ? tw(f, 0, D - 2, 0, 1.012, blade) : interpolate(overshoot(f, D - 2), [0, 1], [1.012, 1]);
  const topX = 1080 + 40 - sweep * travel;
  const botX = topX + SLANT;
  const done = f >= D + 10;
  const line = interpolate(f, [D - 6, D], [1, 0], clamp);
  const s = scaleIn ? tw(f, 0, D + 10, 1.06, 1) : 1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: ground, clipPath: done ? undefined : `polygon(${topX}px 0px, 1200px 0px, 1200px 1920px, ${botX}px 1920px)`}}>
        <AbsoluteFill style={{transform: `scale(${s})`}}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {done ? null : (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: line}}>
          <line x1={topX - 2} y1={0} x2={botX - 2} y2={1920} stroke={edge} strokeWidth={2} />
          <line x1={topX - 5} y1={0} x2={botX - 5} y2={1920} stroke={ALABASTER} strokeWidth={2} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

export type Box = {x: number; y: number; w: number; h: number};
export const PLATE: Box = {x: 60, y: 240, w: 960, h: 1050};

export const boxStyle = (b: Box): React.CSSProperties => ({position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden'});

/** Primitive C: the plate rises while its picture sinks. `pan` then tracks across the wide cover. */
export const CounterPlate: React.FC<{src: string; pan: [number, number]; panDur: number; box?: Box; aspect?: number}> = ({src, pan, panDur, box = PLATE, aspect = 16 / 9}) => {
  const f = useCurrentFrame();
  const rise = f < 18 ? tw(f, 0, 18, 48, -2) : interpolate(overshoot(f, 18), [0, 1], [-2, 0]);
  const scale = tw(f, 0, 18, 1.1, 1.02);
  const sink = tw(f, 0, 18, -48, 0);
  const w = box.h * aspect;
  const x = tw(f, 4, panDur, pan[0], pan[1], (t) => t * t * (3 - 2 * t)) * (w - box.w);
  return (
    <div style={{...boxStyle(box), transform: `translateY(${rise}px)`}}>
      <div style={{position: 'absolute', left: -x, top: 0, width: w, height: box.h, transform: `translateY(${sink}px) scale(${scale})`, transformOrigin: `${x + box.w / 2}px 50%`}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', display: 'block'}} />
      </div>
    </div>
  );
};

/** A pixel-exact window onto a region of a source clip. */
export const Crop: React.FC<{src: string; sw: number; sh: number; region: Box; w: number; h: number; from?: number; rate?: number; filter?: string}> = ({src, sw, sh, region, w, h, from = 0, rate = 1, filter}) => {
  const kx = w / region.w;
  const ky = h / region.h;
  return (
    <div style={{position: 'absolute', width: w, height: h, overflow: 'hidden'}}>
      <OffthreadVideo muted src={staticFile(src)} startFrom={from} playbackRate={rate} style={{position: 'absolute', left: -region.x * kx, top: -region.y * ky, width: sw * kx, height: sh * ky, filter}} />
    </div>
  );
};

/** 1px architectural grid. */
export const Grid: React.FC<{cols: number[]; rows: number[]; color: string; opacity?: number; dx?: number; bleed?: number; colEnd?: number}> = ({cols, rows, color, opacity = 0.35, dx = 0, bleed = 0, colEnd = 1330}) => (
  <div style={{position: 'absolute', inset: 0, opacity, transform: `translateX(${dx}px)`}}>
    {cols.map((x) => <div key={`c${x}`} style={{position: 'absolute', left: x, top: 0, width: 1, height: colEnd, background: color}} />)}
    {rows.map((y) => <div key={`r${y}`} style={{position: 'absolute', left: -bleed, top: y, width: 1080 + bleed * 2, height: 1, background: color}} />)}
  </div>
);
