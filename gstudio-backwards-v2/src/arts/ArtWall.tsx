/* His own works fill the wall. The painting clip, the newspaper and the award hang in front of them on one matted sheet, which keeps its place while the wall changes behind it. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {GEO, Rect, Win, mix, mixRect, prog, useCurrentFrame, useCut} from '../system';
const FRAME: Rect = [0, 0, 1080, 1920], K = 0.68, PIN = 1512;     // the sheet shrinks about the foot of the picture, so the caption line stays where it is in the whole film
export const SHEET: Rect = [0, 242, 1080, 1421];
export const sheetK = (f: number) => prog(f, 240, 20, GEO) * (1 - prog(f, 727, 17, GEO));
export const Sheet: React.FC<{children: React.ReactNode}> = ({children}) => { const k = sheetK(useCurrentFrame()); if (k <= 0) return <>{children}</>; const s = mix(1, K, k);
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${540 * (1 - s)}px, ${PIN * (1 - s)}px) scale(${s})`}}>
    <div style={{position: 'absolute', left: SHEET[0], top: SHEET[1], width: SHEET[2], height: SHEET[3], boxShadow: '0 24px 90px rgba(0,0,0,.42)', opacity: k ** 6}} />
    <Win r={mixRect(FRAME, SHEET, k)}>{children}</Win></div>; };
const WORKS: [string, number, number][] = [['anxiety', 0, 1], ['water', 390, 1], ['poet', 504, -1], ['girl', 630, 1]];      // from which frame, and which way the wall moves: with whatever is moving on the sheet
export const ArtWall: React.FC<{from: Rect}> = ({from}) => { const f = useCurrentFrame(), t = useCut(), p = prog(f, 240, 20, GEO); if (p <= 0) return null;
  return <Win r={mixRect(from, FRAME, p)}>{WORKS.map(([n, at, dir], i) => { const a = i ? prog(f, at, 18, GEO) : 1, b = i < 3 ? prog(f, WORKS[i + 1][1], 18, GEO) : 0, d2 = i < 3 ? WORKS[i + 1][2] : 1; if (a <= 0 || b >= 1) return null;
    const start = [240, 390, 545, 613][i], z = 1 + 0.035 * Math.min(1, Math.max(0, t - start) / 160);
    return <div key={n} style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${1920 * dir * (1 - a)}px)`}}><Img src={staticFile(`wall/${n}.jpg`)} style={{position: 'absolute', width: 1080, height: 1920, transformOrigin: '540px 1700px', transform: `translateY(${-560 * d2 * b}px) scale(${z})`}} /></div>; })}</Win>; };
