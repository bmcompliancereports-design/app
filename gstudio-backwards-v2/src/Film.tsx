import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ArtEditorialSequence} from './arts/ArtEditorialSequence';
import {HUB, NEWS_K, NEWS_X, NEWS_Y, PHOTO} from './arts/registration';
import {CAP, CARBON, DROP, Fonts, Grain, IVORY, Line, Page, Pic, Plate, Razor, Rules, Run, Seq, U, VERMILION, VERMILION_DEEP, Words, X0, X1, Y0, fours, prog} from './system';

const W = X1 - X0;
const at = (f: number, a: number, b: number) => f >= a && f < b;

/* ---------- laptop: one page, one transform, so the bezel cannot move. Only the screen is replaced, through a vertical clip ---------- */
const LS = W / 1080, LX = 0, LY = -212, SCR = {x: 31, y: 619, w: 1019, h: 609};
const Laptop: React.FC<{states: [string, number][]}> = ({states}) => {
  const f = useCurrentFrame(); const n = Math.max(0, states.filter(s => s[1] <= f).length - 1);
  const a = states[Math.max(0, n - 1)][0], b = states[n][0], p = n ? prog(f, states[n][1] - 1, 11) : 1;
  const full = (src: string) => <Img src={staticFile(src)} style={{position: 'absolute', left: -SCR.x, top: -SCR.y, width: 1080, height: 1920}} />;
  return <div style={{position: 'absolute', left: LX, top: LY, width: 1080, height: 1920, transform: `scale(${LS})`, transformOrigin: '0 0'}}>
    <Img src={staticFile(p > 0.5 ? b : a)} style={{position: 'absolute', width: 1080, height: 1920}} />
    {p < 1 && <div style={{position: 'absolute', left: SCR.x, top: SCR.y, width: SCR.w, height: SCR.h, overflow: 'hidden', background: CARBON}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${-115 * p}%)`}}>{full(a)}</div>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${115 * (1 - p)}%)`}}>{full(b)}</div></div>}
  </div>;
};

/* ---------- painting: runs off both sides of the page. At F408 the window closes to the exact rectangle of the newspaper's photograph,
   and the brush tip slides onto the point where the wheel's centre is about to be printed ---------- */
const TIP = {x: 380 + 112 / 2.1875, y: 680 + 128 / 2.1875};      // last tracked brush tip, in painting pixels
const Painting = () => { const f = useCurrentFrame(), p = prog(f, 407, 12), q = prog(f, 240, 18); const mix = (a: number, b: number) => a + (b - a) * p;
  const wx = mix(0, PHOTO.x), wy = mix(Y0, PHOTO.y), ww = mix(1080, PHOTO.w), wh = mix(44 * U, PHOTO.h), px = mix(0, NEWS_X + HUB.x * NEWS_K - TIP.x), py = mix(Y0 - 83, NEWS_Y + HUB.y * NEWS_K - TIP.y);
  return <Page bg={IVORY}><Rules ink={CARBON} /><div style={{position: 'absolute', left: wx, top: wy, width: ww, height: wh, overflow: 'hidden', background: IVORY}}>
    <div style={{position: 'absolute', left: px - wx, top: py - wy + 40 * (1 - q), width: 1080, height: 1398, transform: `scale(${1.1 - 0.1 * q})`}}>
      <Img src={staticFile(`painting/${String(Math.min(44, fours(f - 240))).padStart(3, '0')}.jpg`)} style={{position: 'absolute', width: 1080, height: 1398}} /><Grain /></div></div></Page>; };

/* ---------- two websites, one page each: a hero square on the arts plate's own rectangle, and one strip. One entrance, then a hold ---------- */
const SQ = 34 * U + 3, ST = 44 * U - SQ - U;     // 955 + 28 + 249 = 1232
const Cut: React.FC<{src: string; y: number; h: number; at: number; pos?: string; origin?: string}> = ({src, y, h, at: s, pos, origin}) => <div style={{position: 'absolute', left: X0, top: y, width: W, height: h, overflow: 'hidden'}}>
  <div style={{position: 'absolute', inset: 0, transformOrigin: origin, transform: `scale(${1.08 - 0.08 * prog(useCurrentFrame(), s, 18)})`}}><Pic src={src} pos={pos} /></div></div>;
/** F624–629: a horizontal clip rises through the printed plate and leaves the website in the same rectangle */
const Pulo = () => { const f = useCurrentFrame(), e = Y0 + 44 * U * (1 - prog(f, 623, 6)), done = f >= 629;
  return <>{!done && <div style={{position: 'absolute', left: 0, top: e - 2, width: 1080, height: 2, background: CARBON}} />}
    <div style={{position: 'absolute', inset: 0, clipPath: done ? undefined : `inset(${e}px 0 0 0)`}}><Page bg={IVORY}><Rules ink={CARBON} />
      <Cut src="pulo_poster.jpg" pos="50% 25%" y={Y0} h={SQ} at={623} /><Cut src="art/pulo_island.png" y={Y0 + SQ + U} h={ST} at={623} origin="0% 50%" /></Page></div></>; };
const Batch = () => <Page bg={CARBON}><Rules ink={IVORY} /><Plate at={765} h={ST}><Pic src="art/batch_mark.png" /></Plate><Plate at={765} y={Y0 + ST + U} h={SQ}><Pic src="art/batch_salmon.png" /></Plate></Page>;

/* ---------- different problems: one table that keeps filling ---------- */
const Cell: React.FC<{src: string; at: number; row: number; full: number; to: number; shrink: number; right?: boolean}> = ({src, at: s, row, full, to, shrink, right}) => {
  const f = useCurrentFrame(); if (f < s) return null; const w = right ? to : full + (to - full) * prog(f, shrink, 18);
  const x = right ? X1 - to : X0; return <Plate at={s} x={x} y={Y0 + row * 15 * U} w={w} h={14 * U} origin="0% 50%"><Pic src={src} pos="0% 50%" /></Plate>; };
const Table = () => <Page bg={IVORY}><Rules ink={CARBON} field cols={[2, 22, 36]} />
  <Cell src="cov_laundry.jpg" at={1110} row={0} full={W} to={560} shrink={1156} />
  <Cell src="cov_atelier.jpg" at={1126} row={1} full={W} to={364} shrink={1178} />
  <Cell src="cov_buildquote.jpg" at={1142} row={2} full={W} to={W} shrink={0} />
  <Cell src="cov_jukebox.jpg" at={1158} row={0} full={0} to={364} shrink={0} right />
  <Cell src="cov_bantay.jpg" at={1180} row={1} full={0} to={560} shrink={0} right /></Page>;

/* ---------- the sheet is fed like a platen: every line prints at one writing height, then the paper takes it away ---------- */
const WRITE = (33 + DROP) * U, FEEDS: [number, number, number][] = [[1290, 10, 4 * U], [1368, 12, 36 * U], [1396, 10, 4 * U], [1438, 10, 4 * U]];
const fed = (f: number) => FEEDS.reduce((y, [s, d, by]) => y + by * prog(f, s, d), 0);
const Kinetic = () => { const f = useCurrentFrame(), y = fed(f); const on = (s: number) => WRITE + FEEDS.filter(q => q[0] < s).reduce((v, q) => v + q[2], 0);
  return <Page bg={CARBON}><Rules ink={IVORY} field drawAt={1228} feed={y} />
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${-y}px)`}}>
      <Words words={[['One', 1246], ['creative', 1272]]} base={on(1246)} color={IVORY} out={1384} breathe={1330} />
      <Words words={[['perspective.', 1298, true]]} base={on(1298)} color={IVORY} out={1384} breathe={1330} />
      <Words words={[['What', 1379], ['should', 1385]]} base={on(1380)} color={IVORY} breathe={1496} />
      <Words words={[['your', 1404], ['next', 1412], ['project', 1424]]} base={on(1404)} color={IVORY} breathe={1496} />
      <Words words={[['make', 1446], ['possible?', 1454, true]]} base={on(1446)} color={IVORY} breathe={1496} /></div></Page>; };

const End = () => { const f = useCurrentFrame(); const p = prog(f, 1782, 18), y = 48 * (1 - prog(f, 1769, 18)), n = (u: number) => (u + DROP) * U; return <Page bg={IVORY}><Rules ink={CARBON} field feed={-y} /><div style={{position: 'absolute', inset: 0, transform: `translateY(${y}px)`}}>
  <Words words={[['G.', 1771], ['STUDIO', 1776], ['.', 1786, true]]} base={n(25)} color={CARBON} breathe={1880} />
  <div style={{position: 'absolute', left: X0 + W * (1 - p) / 2, top: n(27), width: W * p, height: 1, background: CARBON}} />
  <Line runs={[r('COMMENT '), w('“PREVIEW”')]} base={n(30)} size={60} em={0.01} in_={1802} breathe={1880} color={CARBON} />
  <Line runs={[r('for a free '), w('backwards'), r(' concept of your site')]} font="ScriptText" base={n(32)} size={44} in_={1814} breathe={1880} color={CARBON} />
  <Line runs={[r('OR TAP THE LINK IN BIO')]} font="ScriptText" base={n(35)} size={30} em={0.04} in_={1830} breathe={1880} color={CARBON} /></div></Page>; };

/* ---------- captions: centred, semi-bold, on flat paper only. Words with weight are bold italic vermilion ---------- */
const w = (t: string): Run => ({t, stress: true}), r = (t: string): Run => ({t});
const CUES: [number, number, Run[]][] = [
  [9, 106, [r('Most websites start with a '), w('template.')]],
  [126, 230, [r('I build '), w('backwards.')]],
  [250, 322, [r('I’m Bons, a '), w('writer'), r(' and '), w('painter')]],
  [331, 399, [r('who builds '), w('custom'), r(' sites and tools.')]],
  [637, 692, [r('So resorts get '), w('direct bookings')]],
  [701, 757, [r('before the first '), w('DM.')]],
  [773, 829, [r('Kitchens know their '), w('prep'), r(' and '), w('costs')]],
  [838, 892, [r('before the doors '), w('open.')]],
  [908, 982, [r('At minsan, alam mo na ang '), w('kailangan')]],
  [998, 1101, [r('bago ka pa '), w('pumila.')]],
  [1118, 1221, [r('Different problems, different '), w('experiences.')]],
  [1541, 1627, [r('And this '), w('next one—')]],
  [1636, 1763, [r('chances are, you’ve had a '), w('slice'), r(' of it.')]]];
/** paper under the caption, by frame: the book alternates verso / recto on every cut */
export const TURNS: [number, string][] = [[0, IVORY], [114, CARBON], [240, IVORY], [765, CARBON], [900, IVORY], [990, CARBON], [1110, IVORY], [1230, CARBON], [1530, IVORY], [1590, CARBON], [1770, IVORY]];
export const paper = (f: number) => TURNS.filter(t => t[0] <= f).pop()![1];
const Captions = () => { const f = useCurrentFrame(); const ink = paper(f) === IVORY ? CARBON : IVORY;
  return <>{CUES.map(([a, b, runs]) => <Line key={a} runs={runs} font="ScriptText" base={CAP} size={44} in_={a} out={b} dur={10} color={ink} stress={a === 9 ? VERMILION_DEEP : VERMILION} />)}</>; };

const Screens = () => { const f = useCurrentFrame(); return <Page bg={CARBON}><Rules ink={IVORY} /><Plate at={114}>
  <Laptop states={[[`red/${String(Math.min(39, Math.max(0, f - 114))).padStart(3, '0')}.jpg`, 0], ['perspective.jpg', 154], ['vision.jpg', 198]]} /></Plate>
  <Captions /></Page>; };

export const Film = () => { const f = useCurrentFrame();
  return <Fonts><AbsoluteFill style={{background: CARBON}}>
    {f < 120 && <Page bg="#B9A88F"><div style={{position: 'absolute', inset: 0, transform: `translateY(${40 * (1 - prog(f, 0, 18))}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.08 - 0.06 * prog(f, 0, 18)})`}}><Seq dir="graphite" i={fours(f)} n={30} /><Grain /></div></div><Captions /></Page>}
    {at(f, 114, 240) && <Razor at={114} edge={IVORY}><Screens /></Razor>}
    {at(f, 240, 420) && <Painting />}
    {at(f, 420, 630) && <ArtEditorialSequence under={<Painting />} />}
    {at(f, 624, 765) && <Pulo />}
    {at(f, 765, 900) && <Batch />}
    {at(f, 900, 990) && <Page bg={IVORY}><Rules ink={CARBON} /><Plate at={900}><Pic src="saligan.jpg" /></Plate>
      <div style={{position: 'absolute', left: X0, top: Y0, width: W, height: 44 * U}}><Razor at={945} edge={CARBON} w={W} h={44 * U}><div style={{position: 'absolute', left: -X0, top: -Y0}}><Plate at={945}><div style={{position: 'absolute', inset: 0, background: '#fff'}}><Img src={staticFile('charter.jpg')} style={{position: 'absolute', left: 0, top: 146, width: W}} /></div></Plate></div></Razor></div></Page>}
    {at(f, 990, 1110) && <Page bg={CARBON}><Rules ink={IVORY} rows={[6, 25, 26, 50].map(v => v + DROP)} />
      <Plate at={990} h={19 * U}><Seq dir="kpA" i={fours(f - 990)} n={38} /></Plate>
      {f >= 1008 && f < 1078 && <Plate at={1008} y={(26 + DROP) * U} h={24 * U}><Seq dir="kpB" i={fours(f - 1008)} n={30} /></Plate>}
      {f >= 1070 && <Plate at={1070} y={(26 + DROP) * U} h={24 * U}><Seq dir="kpC" i={fours(f - 1070)} n={14} /></Plate>}</Page>}
    {at(f, 1110, 1230) && <Table />}
    {at(f, 1230, 1530) && <Kinetic />}
    {at(f, 1530, 1590) && <Page bg={IVORY}><Rules ink={CARBON} /><Plate at={1530}><Seq dir="ganache" i={Math.floor((f - 1530) / 2)} n={30} pos="50% 30%" /></Plate></Page>}
    {at(f, 1590, 1770) && <Page bg={CARBON}><Rules ink={IVORY} /><Store /></Page>}
    {f >= 1770 && <End />}
    {f >= 240 && <Captions />}
  </AbsoluteFill></Fonts>; };
/** Mer-Nel's: first the lit window, then the plate opens upward to the sign */
const Store = () => { const f = useCurrentFrame(); const o = 22 * U * (1 - prog(f, 1634, 18));
  return <div style={{position: 'absolute', inset: 0, clipPath: `inset(${Y0 + o}px 0 0 0)`}}><Plate at={1590}><Seq dir="store" i={fours(f - 1590)} n={46} /></Plate></div>; };
