/* V2.2: one sheet, worked on without lifting the hand. No scene enters by itself: every incoming picture takes over an edge, a rectangle or a line that the outgoing one is already moving. */
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ArtEditorialSequence, PAPER} from './arts/ArtEditorialSequence';
import {HUB, NEWS_K, NEWS_X, NEWS_Y, PHOTO} from './arts/registration';
import {CAP, CARBON, DROP, Fonts, GEO, Grain, IVORY, Line, Page, Pic, Razor, Rect, Rules, Run, SETTLE, Seq, U, VERMILION, VERMILION_DEEP, Win, Words, X0, X1, Y0, Y1, fours, mix, mixRect, prog} from './system';

const W = X1 - X0, H = Y1 - Y0, FRAME: Rect = [0, 0, 1080, 1920], PLATE: Rect = [X0, Y0, W, H];
const at = (f: number, a: number, b: number) => f >= a && f < b;
/** an image fixed on the film frame; the window in front of it does the moving */
const Fixed: React.FC<{src: string; r: Rect; dx?: number; dy?: number; pos?: string; k?: number}> = ({src, r: [x, y, w, h], dx = 0, dy = 0, pos, k = 1}) =>
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `translate(${dx}px, ${dy}px) scale(${k})`}}><Pic src={src} pos={pos} /></div>;

/* ---------- 1. drawing → laptop. The page parts along the sketchbook's own top edge. The paper drops, and its edge straightens into the laptop's lid ---------- */
const EDGE = [314, 172];                                          // top edge of the paper at x = 0 and x = 1080, read from the footage at F112
const Drawing = () => { const f = useCurrentFrame(), q = prog(f, 0, 18), d = 1760 * prog(f, 121, 17, GEO), up = 420 * prog(f, 121, 12, GEO), level = prog(f, 121, 9, GEO);
  const L = EDGE[0] + d, R = EDGE[1] + d + (EDGE[0] - EDGE[1]) * level;
  const sheet = (dy: number) => <div style={{position: 'absolute', inset: 0, transform: `translateY(${40 * (1 - q) + dy}px)`}}><div style={{position: 'absolute', inset: 0, transform: `scale(${1.08 - 0.06 * q})`}}><Seq dir="graphite" i={fours(f)} n={32} /><Grain /></div></div>;
  if (d === 0) return sheet(0);
  return <><div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, 1080px 0, 1080px ${EDGE[1] - up}px, 0 ${EDGE[0] - up}px)`}}>{sheet(-up)}</div>
    <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 ${L}px, 1080px ${R}px, 1080px 1920px, 0 1920px)`}}>{sheet(d)}</div></>; };

/* ---------- 2. laptop → painting. The screen is the first frame of the canvas ---------- */
const LS = W / 1080, LY = -212, SCR = {x: 31, y: 619, w: 1019, h: 609};
const GLASS: Rect = [X0 + SCR.x * LS, Y0 + LY + SCR.y * LS, SCR.w * LS, SCR.h * LS];        // the screen on the film frame
const WORDS: [string, number][] = [['', 0], ['perspective.jpg', 155], ['vision.jpg', 188]];
const Laptop = () => { const f = useCurrentFrame(), n = WORDS.filter(s => s[1] <= f).length - 1, src = (i: number) => i === 0 ? `red/${String(Math.min(39, Math.max(0, f - 124))).padStart(3, '0')}.jpg` : WORDS[i][0];
  const a = src(Math.max(0, n - 1)), b = src(n), p = n ? prog(f, WORDS[n][1] - 1, 11) : 1, dy = -36 * (1 - prog(f, 124, 18, SETTLE));      // lands with the paper: same direction, smaller distance
  const full = (s: string) => <Img src={staticFile(s)} style={{position: 'absolute', left: -SCR.x, top: -SCR.y, width: 1080, height: 1920}} />;
  return <Page bg={CARBON}><Rules ink={IVORY} /><Win r={PLATE}><div style={{position: 'absolute', left: X0, top: Y0 + LY + dy, width: 1080, height: 1920, transform: `scale(${LS})`, transformOrigin: '0 0'}}>
    <Img src={staticFile(p > 0.5 ? b : a)} style={{position: 'absolute', width: 1080, height: 1920}} />
    {p < 1 && <div style={{position: 'absolute', left: SCR.x, top: SCR.y, width: SCR.w, height: SCR.h, overflow: 'hidden', background: CARBON}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${-115 * p}%)`}}>{full(a)}</div>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${115 * (1 - p)}%)`}}>{full(b)}</div></div>}
  </div></Win></Page>; };

/** One camera path for the painting: from the laptop's glass, to the full page, to the newspaper's photograph */
const TIP = {x: 380 + 112 / 2.1875, y: 680 + 128 / 2.1875};      // last tracked brush tip, in painting pixels
const Painting = () => { const f = useCurrentFrame(), rise = prog(f, 217, 11), p = prog(f, 222, 20, GEO), q = prog(f, 405, 17, GEO), open: Rect = [0, Y0, 1080, H], photo: Rect = [PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h];
  const win = q > 0 ? mixRect(open, photo, q) : mixRect(GLASS, open, p), page = mixRect(GLASS, FRAME, p);
  const k0 = GLASS[2] / 1080, k = k0 * Math.pow(1 / k0, p), x = mix(GLASS[0], 0, p) + mix(0, NEWS_X + HUB.x * NEWS_K - TIP.x, q), y = mix(GLASS[1] + GLASS[3] / 2 - 640 * k0, Y0 - 83, p) + mix(0, NEWS_Y + HUB.y * NEWS_K - TIP.y - (Y0 - 83), q);
  if (f < 218) return null;
  return <><Win r={[page[0], page[1] + page[3] * (1 - rise), page[2], page[3] * rise]}><Page bg={IVORY}><Rules ink={CARBON} /></Page></Win>
    <Win r={[win[0], win[1] + win[3] * (1 - rise), win[2], win[3] * rise]}><div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1398, transformOrigin: '0 0', transform: `translate(${x}px, ${y + GLASS[3] * (1 - rise)}px) scale(${k})`}}>
      <Img src={staticFile(`painting/${String(Math.max(0, Math.min(44, fours(f - 240)))).padStart(3, '0')}.jpg`)} style={{position: 'absolute', width: 1080, height: 1398}} /><Grain /></div></Win></>; };

/* ---------- 5, 6. award → Pulo Sereno → BatchCraft. The artwork's frame stays where it is and its picture is pushed out. Then the gutter between the two pictures climbs, and the page changes hands behind it ---------- */
const SQ = 34 * U + 3, ST = H - SQ - U;                             // 955 + 28 + 249 = 1232
const HERO: Rect = [X0, Y0, W, SQ];
const Pulo = () => { const f = useCurrentFrame(), p = prog(f, 584, 17, GEO), s = prog(f, 592, 16, SETTLE), g = gutter(f);
  return <>{p > 0 && <Win r={HERO}>{p < 1 && <><div style={{position: 'absolute', inset: 0, background: IVORY}} /><Fixed src="art/announcement.png" r={HERO} dy={-SQ * 0.4 * p} /></>}</Win>}
    {p > 0 && <Win r={[X0, Y0, W, g - Y0]}><Win r={[X0, Y0 + SQ * (1 - p), W, SQ]}><Fixed src="pulo_poster.jpg" pos="50% 25%" r={HERO} dy={SQ * (1 - p)} /></Win></Win>}
    <Win r={[X0, g + U, W, ST * s]}><Fixed src="art/pulo_island.png" r={[X0, g + U, W, ST]} dy={-22 * (1 - s)} /></Win></>; };
const gutter = (f: number) => mix(Y0 + SQ, Y0 + ST, prog(f, 746, 20, GEO));
const Batch = () => { const f = useCurrentFrame(), g = gutter(f), s = prog(f, 752, 18, SETTLE); return <Page bg={CARBON}><Rules ink={IVORY} />
  <Win r={[X0, Y0, W, g - Y0]}><div style={{position: 'absolute', inset: 0, background: '#04152c'}} /><Fixed src="art/batch_mark.png" r={[X0, g - ST, W, ST]} /></Win>
  <Win r={[X0, g + U, W, Y1 - g - U]}><Fixed src="art/batch_salmon.png" r={[X0, Y0 + ST + U, W, SQ]} dy={(g - Y0 - ST) * 0.35 + 14 * (1 - s)} k={1.03} /></Win></Page>; };
const batchEdge = (f: number) => 1920 * (1 - prog(f, 745, 13, GEO));

/* ---------- 7. BatchCraft → publications. The page changes column by column, on the grid the publication is set on ---------- */
const COLS: [number, number][] = [[0, X0 + 11 * U], [X0 + 11 * U, X0 + 23 * U], [X0 + 23 * U, 1080]];
const Papers = () => { const f = useCurrentFrame(), s = prog(f, 958, 18, SETTLE); return <Page bg={IVORY}><Rules ink={CARBON} /><Win r={PLATE}><Fixed src="saligan.jpg" r={PLATE} /></Win>
  <div style={{position: 'absolute', left: X0, top: Y0, width: W, height: H}}><Razor at={958} edge={CARBON} w={W} h={H}><div style={{position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden'}}><Img src={staticFile('charter.jpg')} style={{position: 'absolute', left: 18 * (1 - s), top: 146, width: W}} /></div></Razor></div></Page>; };
const Columns = () => { const f = useCurrentFrame(); return <>{COLS.map(([a, b], i) => { const p = prog(f, 903 + i * 3, 13, GEO); return <Win key={i} r={[a, 1920 * (1 - p), b - a, 1920 * p]}><div style={{position: 'absolute', inset: 0, transform: `translateY(${120 * (1 - p)}px)`}}><Papers /></div></Win>; })}</>; };

/* ---------- 8. the barangay page is pulled in from the right, in the direction the Charter arrived ---------- */
const TOP: Rect = [X0, Y0, W, 19 * U], LOW: Rect = [X0, (26 + DROP) * U, W, 24 * U];
const Interior = () => { const f = useCurrentFrame(), o = prog(f, 1027, 15, SETTLE), c = prog(f, 1076, 10, GEO); const fr = (d: string, i: number, n: number) => `${d}/${String(Math.max(0, Math.min(n - 1, i))).padStart(3, '0')}.jpg`;
  return <Page bg={CARBON}><Rules ink={IVORY} rows={[6, 25, 26, 50].map(v => v + DROP)} />
    <Win r={TOP}><Fixed src={fr('kpA', fours(f - 1012), 38)} r={TOP} /></Win>
    <Win r={[LOW[0], LOW[1], LOW[2], LOW[3] * o]}>{c < 1 && <Fixed src={fr('kpB', fours(f - 1028), 30)} r={LOW} dx={-W * c} dy={-24 * (1 - o)} />}{c > 0 && <Fixed src={fr('kpC', fours(f - 1077), 14)} r={LOW} dx={W * (1 - c)} />}</Win></Page>; };

/* ---------- 9. four rows of work. The barangay page is cut on the table's three rows; at the end the pictures are taken away and only the sheet is left ---------- */
const ROW = (r: number) => Y0 + r * 15 * U, CH = 14 * U;
const BANDS: [number, number][] = [[0, ROW(1) - U / 2], [ROW(1) - U / 2, ROW(2) - U / 2], [ROW(2) - U / 2, 1920]];
const Table = () => { const f = useCurrentFrame(); const gone = (r: number) => prog(f, 1244 + r * 3, 11, GEO);
  const cell = (src: string, r: number, x: number, w: number, s: number) => { const p = prog(f, s, 14, SETTLE), q = gone(r); return f <= s ? null : <Win key={src} r={[x, ROW(r) + CH * q, w * p, CH * (1 - q)]}><Fixed src={src} r={[x, ROW(r), Math.max(w, 1), CH]} pos="0% 50%" dx={-20 * (1 - p)} /></Win>; };
  const grow = (src: string, r: number, to: number, s: number, shrink: number) => { const p = prog(f, s, 14, SETTLE), w = mix(W, to, prog(f, shrink, 14, GEO)), q = gone(r); return f <= s ? null : <Win key={src} r={[X0, ROW(r) + CH * q, w * p, CH * (1 - q)]}><Fixed src={src} r={[X0, ROW(r), w, CH]} pos="0% 50%" /></Win>; };
  return <Page bg={IVORY}><Rules ink={CARBON} field cols={[2, 22, 36]} />
    {grow('cov_laundry.jpg', 0, 560, 1105, 1159)}{grow('cov_atelier.jpg', 1, 364, 1125, 1177)}{grow('cov_buildquote.jpg', 2, W, 1141, 1900)}
    {cell('cov_jukebox.jpg', 0, X1 - 364, 364, 1165)}{cell('cov_bantay.jpg', 1, X1 - 560, 560, 1183)}</Page>; };
const Bands = () => { const f = useCurrentFrame(); return <>{BANDS.map(([a, b], i) => { const p = prog(f, 1104 + i * 3, 12, GEO); return <Win key={i} r={[1080 * (1 - p), a, 1080 * p, b - a]}><Table /></Win>; })}</>; };

/* ---------- 10. kinetic type. Its page opens out of the last picture's own cell, on the same ruled sheet. The sheet is fed like a platen: every line prints at one writing height ---------- */
const WRITE = (33 + DROP) * U, FEEDS: [number, number, number][] = [[1319, 11, 4 * U], [1380, 14, 36 * U], [1409, 10, 4 * U], [1457, 11, 4 * U]];
const fed = (f: number) => FEEDS.reduce((y, [s, d, by]) => y + by * prog(f, s, d, GEO), 0);
const Kinetic = () => { const f = useCurrentFrame(), y = fed(f); const on = (s: number) => WRITE + FEEDS.filter(q => q[0] < s).reduce((v, q) => v + q[2], 0);
  return <Page bg={CARBON}><Rules ink={IVORY} field feed={y} />
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${-y}px)`}}>
      <Words words={[['One', 1276], ['creative', 1303]]} base={on(1276)} color={IVORY} out={1394} />
      <Words words={[['perspective.', 1329, true]]} base={on(1329)} color={IVORY} out={1394} />
      <Words words={[['What', 1395], ['should', 1403]]} base={on(1395)} color={IVORY} out={1519} />
      <Words words={[['your', 1417], ['next', 1431], ['project', 1444]]} base={on(1417)} color={IVORY} out={1521} />
      <Words words={[['make', 1467], ['possible?', 1477, true]]} base={on(1467)} color={IVORY} out={1523} /></div></Page>; };
const FLOOR: Rect = [X0, ROW(2), W, CH];

/* ---------- 11, 12. type → ganache → storefront. The picture opens from the last line's baseline, as wide as the text was. One rising edge then uncovers the lit window under it ---------- */
const LASTLINE: Rect = [160, WRITE - 1, 760, 2];
const Ganache = () => { const f = useCurrentFrame(), p = prog(f, 1522, 18, GEO), e = mix(Y1, Y0, prog(f, 1583, 17, GEO)); const r = mixRect(LASTLINE, PLATE, p);
  return <Win r={[r[0], r[1], r[2], Math.min(r[3], e - r[1])]}><Fixed src={`ganache/${String(Math.max(0, Math.min(29, Math.floor((f - 1532) / 2)))).padStart(3, '0')}.jpg`} r={PLATE} pos="50% 30%" dy={-(Y1 - e) * 0.12} k={1.24} /></Win>; };
/** Mer-Nel's: first the lit window, then the plate opens upward to the sign. `dy` lets the last move bring the fascia onto the closing line */
const Store: React.FC<{dy?: number}> = ({dy = 0}) => { const f = useCurrentFrame(); const top = mix(Y0 + 22 * U, Y0, prog(f, 1634, 20, GEO));
  return <Win r={[X0, top + dy, W, Y1 - top]}><div style={{position: 'absolute', left: X0, top: Y0 + dy, width: W, height: H}}><Seq dir="store" i={fours(f - 1590)} n={46} /></div></Win>; };

/* ---------- 13. storefront → end card. The dark page closes onto the top edge of the red fascia. What is left of it is the rule of the end card ---------- */
const FASCIA = 621, RULE = (27 + DROP) * U;                         // fascia read from the footage at F1755
const Close = () => { const p = prog(useCurrentFrame(), 1756, 19, GEO); if (p >= 1) return null;
  return <Win r={[mix(0, X0, p), mix(0, RULE, p), mix(1080, W, p), mix(1920, 1, p)]}><Page bg={CARBON}><Rules ink={IVORY} /><Store dy={(RULE - FASCIA) * p} /></Page></Win>; };
const End = () => { const n = (u: number) => (u + DROP) * U; return <Page bg={IVORY}><Rules ink={CARBON} field />
  <div style={{position: 'absolute', left: X0, top: RULE, width: W, height: 1, background: CARBON}} />
  <Words words={[['G.', 1773], ['STUDIO', 1776], ['.', 1780, true]]} base={n(25)} color={CARBON} />
  <Line runs={[r('COMMENT '), w('“PREVIEW”')]} base={n(30)} size={60} em={0.01} in_={1796} color={CARBON} />
  <Line runs={[r('for a free '), w('backwards'), r(' concept of your site')]} font="ScriptText" base={n(32)} size={44} in_={1800} color={CARBON} />
  <Line runs={[r('OR TAP THE LINK IN BIO')]} font="ScriptText" base={n(35)} size={30} em={0.04} in_={1812} color={CARBON} /></Page>; };

/* ---------- captions: centred, semi-bold, on flat paper only. Words with weight are bold italic vermilion. Every caption has left before its page starts to change ---------- */
const w = (t: string): Run => ({t, stress: true}), r = (t: string): Run => ({t});
export const CUES: [number, number, string, Run[]][] = [
  [9, 114, CARBON, [r('Most websites start with a '), w('template.')]],
  [140, 210, IVORY, [r('I build '), w('backwards.')]],
  [242, 298, CARBON, [r('I’m Bons, a '), w('writer'), r(' and '), w('painter')]],
  [306, 397, CARBON, [r('who builds '), w('custom'), r(' sites and tools.')]],
  [590, 661, CARBON, [r('So resorts get '), w('direct bookings')]],
  [669, 738, CARBON, [r('before the first '), w('DM.')]],
  [768, 838, IVORY, [r('Kitchens know their '), w('prep'), r(' and '), w('costs')]],
  [846, 894, IVORY, [r('before the doors '), w('open.')]],
  [925, 1000, CARBON, [r('At minsan, alam mo na ang '), w('kailangan')]],
  [1035, 1097, IVORY, [r('bago ka pa '), w('pumila.')]],
  [1127, 1236, CARBON, [r('Different problems, different '), w('experiences.')]],
  [1544, 1627, IVORY, [r('And this '), w('next one—')]],
  [1636, 1748, IVORY, [r('chances are, you’ve had a '), w('slice'), r(' of it.')]]];
const Captions = () => <>{CUES.map(([a, b, ink, runs]) => <Line key={a} runs={runs} font="ScriptText" base={CAP} size={44} in_={a} out={b} dur={10} color={ink} stress={a === 9 ? VERMILION_DEEP : VERMILION} />)}</>;

export const Film = () => { const f = useCurrentFrame(), e = batchEdge(f), slide = prog(f, 1008, 16, GEO), room = prog(f, 1252, 18, GEO);
  return <Fonts><AbsoluteFill style={{background: CARBON}}>
    {at(f, 121, 244) && <Laptop />}
    {f < 139 && <Drawing />}
    {at(f, 217, PAPER) && <Painting />}
    {at(f, PAPER, 608) && <ArtEditorialSequence under={<Painting />} />}
    {at(f, 608, 759) && <Page bg={IVORY}><Rules ink={CARBON} /></Page>}
    {at(f, 584, 759) && <Pulo />}
    {at(f, 745, 924) && <Win r={[0, e, 1080, 1920 - e]}><Batch /></Win>}
    {at(f, 903, 924) && <Columns />}
    {at(f, 924, 1025) && <div style={{position: 'absolute', inset: 0, transform: `translateX(${-270 * slide}px)`}}><Papers /></div>}
    {at(f, 1008, 1124) && <div style={{position: 'absolute', inset: 0, transform: `translateX(${1080 * (1 - slide)}px)`}}><Interior /></div>}
    {at(f, 1104, 1124) && <Bands />}
    {at(f, 1124, 1271) && <Table />}
    {at(f, 1251, 1590) && <Win r={mixRect([FLOOR[0], FLOOR[1] + CH, FLOOR[2], 0], FRAME, room)}><Kinetic /></Win>}
    {at(f, 1541, 1757) && <Page bg={CARBON}><Rules ink={IVORY} />{f >= 1583 && <Store />}</Page>}
    {at(f, 1522, 1601) && <Ganache />}
    {f >= 1757 && <><End /><Close /></>}
    <Captions />
  </AbsoluteFill></Fonts>; };
