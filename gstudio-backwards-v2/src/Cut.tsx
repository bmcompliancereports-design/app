/* The client's cut, 34.6 s, as one camera move. "Follow the dot": the camera dives into a round thing in one world and comes out of a round thing in the next.
   bowl → horizon, lantern → plate, plate → magnifier, seal → brass stamp, badge → the red dot of G. Studio, and through that dot into the closing lines. */
import React from 'react';
import {useCurrentFrame as useOutput} from 'remotion';
import {Batch, Captions, Ending, Interior, Island, Opening, Papers, Table} from './Film';
import {DIVES, DOTS, Dot, lens, zoom} from './camera';
import {CARBON, Clock, Fonts, VERMILION} from './system';
export const LENGTH = 2076;
/** cut time → scene time. While he paints, only the painting itself moves on; nothing is shown twice. */
const scene = (t: number) => t < 410 ? t : t < 511 ? 410 + (t - 410) * 60 / 101 : t < 588 ? t - 41 : t < 682 ? t + 17 : t + 83;
/** worlds in order: component, its clock (held at its own ends), the dot the camera comes out of, the dot it leaves through */
const hold = (a: number, b: number) => (t: number) => Math.min(b, Math.max(a, t + 83));
const WORLDS: [React.FC, (t: number) => number][] = [
  [Opening, t => t < 682 ? scene(t) : t + 17], [Island, hold(752, 906)], [Batch, hold(931, 1117)], [Papers, hold(1096, 1229)], [Interior, hold(1230, 1351)], [Table, hold(1342, 1483)], [Ending, t => t + 83]];
const RED = [4, 5];
const Frame: React.FC<{t: number}> = ({t}) => {
  const d = DIVES.findIndex(([m, a, b]) => t > m - a && t < m + b), n = DIVES.filter(([m]) => t >= m).length;
  const world = (i: number, k = 0, dot: Dot | null = null) => { const [W, clock] = WORLDS[i], q = dot && k > 0 ? lens(dot, k) : null;
    return <Clock.Provider value={{f: clock(t), t}}><div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: q ? `translate(${q.tx}px, ${q.ty}px) scale(${q.s})` : undefined}}><W /></div></Clock.Provider>; };
  const red = (q: {x: number; y: number; r: number}) => <div style={{position: 'absolute', left: q.x - q.r, top: q.y - q.r, width: 2 * q.r, height: 2 * q.r, borderRadius: '50%', background: VERMILION}} />;
  let picture = world(n);
  if (d >= 0) { const [m, a, b] = DIVES[d], [from, to] = DOTS[d], isRed = RED.includes(d);
    if (t < m) { const u = (t - m + a) / a, k = zoom(d, t), q = lens(from, k), open = Math.min(1, Math.max(0, (u - 0.45) / 0.5)), hole = q.r * (1 - Math.pow(1 - open, 2)) * 1.0;
      picture = <>{world(d, k, from)}{hole > 0 && <div style={{position: 'absolute', inset: 0, clipPath: `circle(${hole}px at ${q.x}px ${q.y}px)`}}>{isRed ? <div style={{position: 'absolute', inset: 0, background: VERMILION}} /> : world(d + 1, 1, to)}</div>}</>; }
    else { const v = (t - m) / b, k = zoom(d, t); picture = <>{world(d + 1, k, to)}{d === 5 ? red((q => ({...q, r: q.r * Math.min(1, (1 - v) * 2.2)}))(lens(to, k))) : d === 4 && k > 0.5 ? red(lens(to, k)) : null}</>; } }
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: CARBON}}>{picture}<Clock.Provider value={{f: scene(t), t}}><Captions /></Clock.Provider></div>; };
export const Cut = () => <Fonts><Frame t={useOutput()} /></Fonts>;
/** Motion blur, as in a camera: where the picture moves fast, each frame is the mean of N moments inside a half-open shutter. */
export const N = 8, MOVES: [number, number][] = [[146, 164], [236, 261], [391, 409], [527, 563], [614, 642], [669, 700], [818, 848], [1009, 1037], [1093, 1100], [1147, 1175], [1257, 1285], [1402, 1429], [1680, 1698], [1741, 1758], [1792, 1811], [1914, 1932]];
export const SUB = MOVES.flatMap(([a, b]) => Array.from({length: b - a}, (_, i) => a + i)).flatMap(t => Array.from({length: N}, (_, j) => t + ((j + 0.5) / N - 0.5) * 0.6));
export const Sub = () => <Fonts><Frame t={SUB[useOutput()]} /></Fonts>;
