import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {ALABASTER, OBSIDIAN, SERIF, SNAP, ACCENT_ON_DARK, WHIP, micro, tw} from './theme';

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

/** Four-frame posterize step. */
export const Hold: React.FC<{children: React.ReactNode}> = ({children}) => <Freeze frame={Math.floor(useCurrentFrame() / 4) * 4}>{children}</Freeze>;

/** 0% to 2% to 0% in 16 frames, once per 30-frame beat, inside [start, end]. */
export const breath = (f: number, range?: [number, number]) => {
  const k = range ? f - range[0] : -1;
  return range && k >= 0 && f <= range[1] && k % 30 < 16 && range[0] + Math.floor(k / 30) * 30 + 16 <= range[1] + 1 ? 2 * Math.sin((Math.PI * (k % 30)) / 16) : 0;
};

/** Places a line so its baseline is exactly y (a multiple of 28). lead = baseline offset of the face at line-height 1. */
export const Baseline: React.FC<{y: number; size: number; lead?: number; x?: number; w?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({y, size, lead = 0.793, x = MARGIN, w = 936, style, children}) => (
  <div style={{position: 'absolute', left: x, width: w, top: Math.round(y - lead * size), fontFamily: SERIF, fontSize: size, lineHeight: 1, ...style}}>{children}</div>
);

/** 12-column hairline grid with rules on the 28 px baseline. Steps 0 to 6 px every 24 frames; dy = 0. */
export const SwissGrid: React.FC<{color: string; rules: number[]}> = ({color, rules}) => {
  const step = Math.floor(useCurrentFrame() / 24) % 2;
  return <Grid cols={[...new Array(12).fill(0).map((_, i) => col(i)), 1007]} rows={rules} color={color} opacity={0.28} dx={6 * step} bleed={8} colEnd={1920} />;
};

/**
 * Kinetic kerning on a masked baseline. Each word starts scattered and wide-tracked under the line, then snaps onto it.
 * A hidden copy holds the final width, so the line never reflows while the tracking closes.
 */
export const Kinetic: React.FC<{text: string; at: number; stagger?: number; ats?: number[]; dur?: number; dot?: string; pulse?: [number, number]; style?: React.CSSProperties}> = ({text, at, stagger = 4, ats, dur = 10, dot, pulse, style}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={{overflow: 'hidden', height: '1.15em', lineHeight: 1, letterSpacing: '0.02em', whiteSpace: 'nowrap', padding: '0 60px', margin: '0 -60px', ...style}}>
      {words.map((w, i) => {
        const start = ats?.[i] ?? at + i * stagger;
        const t = tw(f, start, dur, 0, 1, SNAP);
        const from = random(`${text}${i}`) * 96 - 48;
        const x = from * (1 - t) + Math.sign(from) * 2 * t * (1 - micro(f, start + 8));
        const body = dot && i === words.length - 1 ? <>{w.slice(0, -1)}<span style={{color: dot}}>{w.slice(-1)}</span></> : w;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', marginRight: i < words.length - 1 ? '0.24em' : 0}}>
            <span style={{visibility: 'hidden'}}>{body}</span>
            <span style={{position: 'absolute', left: 0, top: 0, visibility: f <= start ? 'hidden' : 'visible', letterSpacing: `${0.8 - 0.78 * t}em`, transform: `translate(${x}px, ${115 * (1 - t) + breath(f, pulse)}%)`}}>{body}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Subtitle, one line, baseline locked at y=1400. `*word*` sets vermilion italic. */
export const Sub: React.FC<{text: string; at: number; until: number; color?: string; accent?: string}> = ({text, at, until, color = ALABASTER, accent = ACCENT_ON_DARK}) => {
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

/** Razor wipe: 6 frames, width 0 to 100%, hard 2 px edge. The content inside never moves. */
export const Razor: React.FC<{box?: Box; children: React.ReactNode}> = ({box = {x: 0, y: 0, w: 1080, h: 1920}, children}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, height: box.h, width: box.w * tw(f, 0, 6, 0, 1, WHIP), overflow: 'hidden', boxSizing: 'border-box', borderRight: f < 6 ? `2px solid ${ALABASTER}` : undefined}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: box.w, height: box.h, background: OBSIDIAN}}>{children}</div>
    </div>
  );
};

export type Box = {x: number; y: number; w: number; h: number};
/** The one locked container. */
export const PLATE: Box = {x: 72, y: 252, w: 936, h: 1036};

export const boxStyle = (b: Box): React.CSSProperties => ({position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden'});

/** Counter-motion dolly inside a container that does not move: outer +48 to 0 px, inner 1.10 to 1.02, 18 frames. */
export const Dolly: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${tw(f, 0, 18, 48, 0, SNAP)}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${tw(f, 0, 18, 1.1, 1.02, SNAP)})`}}>{children}</div>
    </div>
  );
};

/** Post-entry drift: a media layer wider than its container, moving at v px per frame. */
export const DRIFT = 0.62;
export const Pan: React.FC<{w: number; h: number; left: number; top?: number; v?: number; children: React.ReactNode}> = ({w, h, left, top = 0, v = DRIFT, children}) => (
  <div style={{position: 'absolute', left, top, width: w, height: h, transform: `translateX(${-v * useCurrentFrame()}px)`}}>{children}</div>
);

/** Keeps the subtitle legible over full-bleed footage. */
export const Scrim: React.FC = () => (
  <div style={{position: 'absolute', left: 0, width: 1080, top: 1200, height: 720, background: 'linear-gradient(rgba(5,5,5,0) 0px, rgba(5,5,5,0.55) 90px, rgba(5,5,5,0.92) 155px, rgba(5,5,5,0.94) 100%)'}} />
);

/** 1px architectural grid. */
export const Grid: React.FC<{cols: number[]; rows: number[]; color: string; opacity?: number; dx?: number; bleed?: number; colEnd?: number}> = ({cols, rows, color, opacity = 0.4, dx = 0, bleed = 0, colEnd = 1330}) => (
  <div style={{position: 'absolute', inset: 0, opacity, transform: `translateX(${dx}px)`}}>
    {cols.map((x) => <div key={`c${x}`} style={{position: 'absolute', left: x, top: 0, width: 1, height: colEnd, background: color}} />)}
    {rows.map((y) => <div key={`r${y}`} style={{position: 'absolute', left: -bleed, top: y, width: 1080 + bleed * 2, height: 1, background: color}} />)}
  </div>
);
