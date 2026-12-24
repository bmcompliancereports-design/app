import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {ALABASTER, OBSIDIAN, SERIF, SNAP, VERMILION, WHIP, micro, tw} from './theme';

export const GRADE = 'contrast(1.08) saturate(0.86)';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Grain: React.FC = () => {
  const step = Math.floor(useCurrentFrame() / 2);
  const x = Math.floor(random(`gx${step}`) * 540);
  const y = Math.floor(random(`gy${step}`) * 540);
  // All tiles stay mounted so a refresh never waits on an image load.
  return (
    <AbsoluteFill style={{opacity: 0.045, pointerEvents: 'none'}}>
      {new Array(8).fill(0).map((_, i) => (
        <Img key={i} src={staticFile(`grain/s${i}.png`)} style={{position: 'absolute', width: 1, height: 1, visibility: 'hidden'}} />
      ))}
      <AbsoluteFill style={{backgroundImage: `url(${staticFile(`grain/s${step % 8}.png`)})`, backgroundPosition: `${x}px ${y}px`}} />
    </AbsoluteFill>
  );
};

/** One line rising from behind its own baseline. No opacity. */
export const Mask: React.FC<{at: number; out?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, out, style, children}) => {
  const f = useCurrentFrame();
  const y = f < at ? 115 : out !== undefined && f >= out ? tw(f, out, 12, 0, -115, (t) => t * t * t) : tw(f, at, 10, 115, 0, SNAP);
  return (
    <div style={{overflow: 'hidden', padding: '0.06em 0 0.24em', marginBottom: '-0.24em', whiteSpace: 'nowrap', ...style}}>
      <div style={{transform: `translateY(${y}%)`, visibility: f <= at ? 'hidden' : 'visible'}}>{children}</div>
    </div>
  );
};

/** 12 columns, 24 px gutters, 72 px margins, 28 px baseline: col(n) is the left edge of column n. */
export const MARGIN = 72;
export const col = (n: number) => MARGIN + n * 80;

/** 15 fps posterize-time: every picture is held for four frames. */
export const Hold: React.FC<{children: React.ReactNode}> = ({children}) => <Freeze frame={Math.floor(useCurrentFrame() / 4) * 4}>{children}</Freeze>;

/**
 * Kinetic kerning on a masked baseline. Each word starts scattered and wide-tracked under the line, then snaps onto it.
 * A hidden copy holds the final width, so the line never reflows while the tracking closes.
 */
export const Kinetic: React.FC<{text: string; at: number; stagger?: number; ats?: number[]; dot?: string; style?: React.CSSProperties}> = ({text, at, stagger = 4, ats, dot, style}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={{overflow: 'hidden', height: '1.15em', lineHeight: 1, letterSpacing: '0.02em', whiteSpace: 'nowrap', padding: '0 60px', margin: '0 -60px', ...style}}>
      {words.map((w, i) => {
        const start = ats?.[i] ?? at + i * stagger;
        const t = tw(f, start, 10, 0, 1, SNAP);
        const from = random(`${text}${i}`) * 96 - 48;
        const x = from * (1 - t) + Math.sign(from) * 2 * t * (1 - micro(f, start + 8));
        const body = dot && i === words.length - 1 ? <>{w.slice(0, -1)}<span style={{color: dot}}>{w.slice(-1)}</span></> : w;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', marginRight: i < words.length - 1 ? '0.24em' : 0}}>
            <span style={{visibility: 'hidden'}}>{body}</span>
            <span style={{position: 'absolute', left: 0, top: 0, visibility: f <= start ? 'hidden' : 'visible', letterSpacing: `${0.8 - 0.78 * t}em`, transform: `translate(${x}px, ${115 * (1 - t)}%)`}}>{body}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Subtitle, one line, baseline locked at y=1400. `*word*` sets vermilion italic. */
export const Sub: React.FC<{text: string; at: number; until: number; color?: string; accent?: string}> = ({text, at, until, color = ALABASTER, accent = VERMILION}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  return (
    <div style={{position: 'absolute', top: 1363, left: 0, width: 1080, textAlign: 'center', fontFamily: SERIF, fontSize: 40, lineHeight: '48px', color}}>
      <Mask at={at}>
        {text.split('*').map((part, i) => (i % 2 ? <em key={i} style={{color: accent}}>{part}</em> : <span key={i}>{part}</span>))}
      </Mask>
    </div>
  );
};

/** Primitive A: the diagonal shear, top-right to bottom-left, with a razor stroke drawn along its edge. */
export const Shear: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const D = 18;
  const SLANT = 620; // horizontal run of the cut across the full height
  const topX = 1120 - tw(f, 0, D, 0, 1, WHIP) * (1080 + SLANT + 80);
  const botX = topX + SLANT;
  const drawn = tw(f, 3, 6, 0, 1, WHIP);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: OBSIDIAN, clipPath: f >= D ? undefined : `polygon(${topX}px 0px, 1200px 0px, 1200px 1920px, ${botX}px 1920px)`}}>
        <AbsoluteFill style={{transform: `scale(${tw(f, 0, D, 1.06, 1, WHIP)})`}}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {f < 13 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: interpolate(f, [9, 13], [1, 0], clamp)}}>
          <line x1={topX - 1} y1={0} x2={topX - 1 + SLANT * drawn} y2={1920 * drawn} stroke={ALABASTER} strokeWidth={2} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

export type Box = {x: number; y: number; w: number; h: number};
export const PLATE: Box = {x: 72, y: 252, w: 936, h: 1232};

export const boxStyle = (b: Box): React.CSSProperties => ({position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden'});

const SCRIM = 'linear-gradient(rgba(5,5,5,0) 0px, rgba(5,5,5,0.55) 90px, rgba(5,5,5,0.92) 155px, rgba(5,5,5,0.94) 100%)';
/** Primitive C, the counter-motion dolly: the plate rises 48 px while its picture scales 1.10 to 1.02, one curve, 18 frames. */
export const CounterPlate: React.FC<{box?: Box; scrim?: boolean; children: React.ReactNode}> = ({box = PLATE, scrim, children}) => {
  const f = useCurrentFrame();
  return (
    <div style={{...boxStyle(box), transform: `translateY(${tw(f, 0, 18, 48, 0, SNAP)}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${tw(f, 0, 18, 1.1, 1.02, SNAP)})`}}>{children}</div>
      {scrim ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, top: 1200 - box.y, background: SCRIM}} /> : null}
    </div>
  );
};

/** Keeps the locked off-white and vermilion subtitle legible over anything bright. */
export const Scrim: React.FC<{box?: Box}> = ({box = {x: 0, y: 0, w: 1080, h: 1920}}) => {
  const bottom = box.y + box.h;
  return (
    <div style={{position: 'absolute', left: box.x, width: box.w, top: 1200, height: bottom - 1200, background: SCRIM}} />
  );
};

/** 1px architectural grid. */
export const Grid: React.FC<{cols: number[]; rows: number[]; color: string; opacity?: number; dx?: number; bleed?: number; colEnd?: number}> = ({cols, rows, color, opacity = 0.4, dx = 0, bleed = 0, colEnd = 1330}) => (
  <div style={{position: 'absolute', inset: 0, opacity, transform: `translateX(${dx}px)`}}>
    {cols.map((x) => <div key={`c${x}`} style={{position: 'absolute', left: x, top: 0, width: 1, height: colEnd, background: color}} />)}
    {rows.map((y) => <div key={`r${y}`} style={{position: 'absolute', left: -bleed, top: y, width: 1080 + bleed * 2, height: 1, background: color}} />)}
  </div>
);
