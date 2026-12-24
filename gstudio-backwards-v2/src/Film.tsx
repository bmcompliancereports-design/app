import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {CAP, CARBON, Fonts, Grain, IVORY, Line, Page, Pic, Plate, RED, Razor, Rules, Run, Seq, U, Words, measure, X0, X1, Y0, fours, prog} from './system';

const W = X1 - X0;
const at = (f: number, a: number, b: number) => f >= a && f < b;

/* ---------- laptop: identical transform on both pages, so the bezel holds register through the page turn ---------- */
const LS = W / 1080, LX = 0, LY = -212, SCR = {x: 31, y: 619, w: 1019, h: 609};
const Laptop: React.FC<{body: string; a: string; b: string; push: number}> = ({body, a, b, push}) => {
  const p = prog(useCurrentFrame(), push - 1, 11);
  const full = (src: string, dy = 0) => <Img src={staticFile(src)} style={{position: 'absolute', left: -SCR.x, top: -SCR.y + dy, width: 1080, height: 1920}} />;
  return <div style={{position: 'absolute', left: LX, top: LY, width: 1080, height: 1920, transform: `scale(${LS})`, transformOrigin: '0 0'}}>
    <Img src={staticFile(p > 0 ? b : body)} style={{position: 'absolute', width: 1080, height: 1920}} />
    {p > 0 && p < 1 && <div style={{position: 'absolute', left: SCR.x, top: SCR.y, width: SCR.w, height: SCR.h, overflow: 'hidden', background: CARBON}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${-115 * p}%)`}}>{full(a)}</div>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${115 * (1 - p)}%)`}}>{full(b)}</div></div>}
  </div>;
};

const ESSAYS = [['Mga Bagay na', 'Naiiwan Kapag', 'Hindi Tayo', 'Nakatingin'], ['Ang Mahal ng', 'Libre sa', 'Gobyerno'], ['The Myth of', 'Taking the', 'High Road']];
const Essays = () => { const f = useCurrentFrame(); return <Page bg={CARBON}><Rules ink={IVORY} field cols={[2, 15, 36]} />
  {ESSAYS.map((ls, r) => { const s = 270 + r * 7, y = Y0 + r * 15 * U, p = prog(f, s, 18); return <React.Fragment key={r}>
    <div style={{position: 'absolute', left: X0, top: y, width: 364, height: 392, overflow: 'hidden'}}><div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `translateY(${(1 - p) * 60}%)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.1 - 0.08 * p})`}}><Pic src={`essay${r + 1}.jpg`} /></div></div></div>
    {ls.map((t, i) => <Line key={i} runs={[{t}]} font="ArchivoText" x={X0 + 14 * U} base={y + 2 * U + i * 3 * U} size={72} em={-0.02} in_={s + 2 + i * 2} color={IVORY} />)}
  </React.Fragment>; })}</Page>; };

/* ---------- Pulo Sereno: the scrolled page is re-assembled from the master, then scrolled again on fours ---------- */
const Pulo = () => { const f = useCurrentFrame(), k = fours(f - 540) * 4; const s = W / 936;
  const scroll = prog(k, 6, 58) * 640 + prog(k, 66, 58) * 690;
  return <Plate at={540}><div style={{position: 'absolute', inset: 0, background: '#E4DCCD'}}>
    <Img src={staticFile('pulo_page.jpg')} style={{position: 'absolute', left: 0, top: 24 + 128 * s - scroll, width: W}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 26, background: '#F1EDE5'}} />
    <Img src={staticFile('pulo_head.jpg')} style={{position: 'absolute', left: 0, top: 24, width: W}} /></div></Plate>; };

const Batch = () => { const f = useCurrentFrame(); return <Plate at={720}>
  <div style={{position: 'absolute', inset: 0, background: '#04122a'}}><Pic src="batch_title.jpg" pos="50% 100%" /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#030b19 0%, #030b19 6%, #071a35 70%, #04122a 100%)'}} />
    <Img src={staticFile(`batch/${String(Math.min(37, fours(f - 720))).padStart(3, '0')}.jpg`)} style={{position: 'absolute', left: 0, top: 44, width: W, WebkitMaskImage: 'linear-gradient(transparent 0%, #000 1.2%, #000 84%, transparent 93%)'}} /></div></Plate>; };

/* ---------- different problems: one table that keeps filling ---------- */
const Cell: React.FC<{src: string; at: number; row: number; full: number; to: number; shrink: number; right?: boolean}> = ({src, at: s, row, full, to, shrink, right}) => {
  const f = useCurrentFrame(); if (f < s) return null; const w = right ? to : full + (to - full) * prog(f, shrink, 18);
  const x = right ? X1 - to : X0; return <Plate at={s} x={x} y={Y0 + row * 15 * U} w={w} h={14 * U} origin="0% 50%"><Pic src={src} pos="0% 50%" /></Plate>; };
const Table = () => <Page bg={CARBON}><Rules ink={IVORY} field cols={[2, 22, 36]} />
  <Cell src="cov_laundry.jpg" at={1110} row={0} full={W} to={560} shrink={1170} />
  <Cell src="cov_atelier.jpg" at={1132} row={1} full={W} to={364} shrink={1200} />
  <Cell src="cov_buildquote.jpg" at={1155} row={2} full={W} to={560} shrink={1230} />
  <Cell src="cov_jukebox.jpg" at={1172} row={0} full={0} to={364} shrink={0} right />
  <Cell src="cov_bantay.jpg" at={1202} row={1} full={0} to={560} shrink={0} right /></Page>;

/* ---------- the sheet is fed like a platen: every line prints at one writing height, then the paper takes it away ---------- */
const WRITE = 33 * U, FEEDS: [number, number, number][] = [[1323, 10, 4 * U], [1384, 12, 36 * U], [1412, 10, 4 * U], [1454, 10, 4 * U]];
const fed = (f: number) => FEEDS.reduce((y, [s, d, by]) => y + by * prog(f, s, d), 0);
const Kinetic = () => { const f = useCurrentFrame(), y = fed(f); const on = (s: number) => WRITE + FEEDS.filter(q => q[0] < s).reduce((v, q) => v + q[2], 0);
  return <Page bg={CARBON}><Rules ink={IVORY} field drawAt={1258} feed={y} />
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${-y}px)`}}>
      <Words words={[['One', 1277], ['creative', 1304]]} base={on(1277)} color={IVORY} out={1400} breathe={1356} />
      <Words words={[['perspective.', 1331]]} base={on(1331)} color={IVORY} out={1400} breathe={1356} />
      <Words words={[['What', 1395], ['should', 1401]]} base={on(1396)} color={IVORY} breathe={1502} />
      <Words words={[['your', 1420], ['next', 1428], ['project', 1440]]} base={on(1420)} color={IVORY} breathe={1502} />
      <Words words={[['make', 1462], ['possible?', 1470]]} base={on(1462)} color={IVORY} breathe={1502} /></div></Page>; };

const End = () => { const f = useCurrentFrame(); const p = prog(f, 1782, 18), y = 48 * (1 - prog(f, 1769, 18)); return <Page bg={IVORY}><Rules ink={CARBON} field feed={-y} /><div style={{position: 'absolute', inset: 0, transform: `translateY(${y}px)`}}>
  <Words words={[['G.', 1771], ['STUDIO', 1776]]} base={25 * U} color={CARBON} breathe={1880} />
  <EndDot />
  <div style={{position: 'absolute', left: X0, top: 27 * U, width: W * p, height: 1, background: CARBON}} />
  <Line runs={[{t: 'COMMENT “PREVIEW”'}]} x={X0} base={30 * U} size={56} em={0.02} in_={1802} breathe={1880} color={CARBON} />
  <Line runs={[{t: 'for a free backwards concept of your site', font: 'SerifTextItalic'}]} x={X0} base={32 * U} size={40} in_={1814} breathe={1880} color={CARBON} />
  <Line runs={[{t: 'OR TAP THE LINK IN BIO', font: 'SerifText'}]} x={X0} base={35 * U} size={28} em={0.04} in_={1830} breathe={1880} color={CARBON} /></div></Page>; };
const EndDot = () => { const x = X0 + measure('G. ', 'SerifDisplay', 96, 0.02) + measure('STUDIO', 'SerifDisplay', 96, 0.02); return <Line runs={[{t: '.'}]} x={x} base={25 * U} size={96} in_={1786} dur={10} breathe={1880} color={RED} />; };

/* ---------- captions: ivory on carbon, carbon on ivory, on flat paper only ---------- */
const it = (t: string): Run => ({t, font: 'SerifTextItalic'}), r = (t: string): Run => ({t});
const CUES: [number, number, Run[]][] = [
  [9, 151, [r('Most websites start with a template.')]],
  [169, 249, [r('I build '), it('backwards.')]],
  [259, 361, [r('I’m Bons, a '), it('writer'), r(' and '), it('painter')]],
  [371, 487, [r('who builds custom sites and tools.')]],
  [497, 580, [r('So resorts get direct bookings')]],
  [590, 668, [r('before the first '), it('DM.')]],
  [678, 772, [r('Kitchens know their prep and costs')]],
  [782, 863, [r('before the doors open.')]],
  [879, 994, [r('At minsan, alam mo na ang '), it('kailangan')]],
  [1004, 1103, [r('bago ka pa '), it('pumila.')]],
  [1121, 1253, [r('Different problems, different experiences.')]],
  [1541, 1627, [r('And this next one—')]],
  [1636, 1763, [r('chances are, you’ve had a '), it('slice'), r(' of it.')]]];
/** paper under the caption, by frame: the book alternates verso / recto on every cut */
export const TURNS: [number, string][] = [[0, IVORY], [158, CARBON], [210, IVORY], [270, CARBON], [360, IVORY], [510, CARBON], [540, IVORY], [675, CARBON], [720, IVORY], [870, CARBON], [960, IVORY], [1110, CARBON], [1530, IVORY], [1590, CARBON], [1770, IVORY]];
export const paper = (f: number) => TURNS.filter(t => t[0] <= f).pop()![1];
const Captions = () => { const f = useCurrentFrame(); const ink = paper(f) === IVORY ? CARBON : IVORY;
  return <>{CUES.map(([a, b, runs]) => <Line key={a} runs={runs} font="SerifText" x={X0} base={CAP} size={40} in_={a} out={b} dur={10} color={ink} />)}</>; };

const Red = () => { const f = useCurrentFrame(); return <Page bg={CARBON}><Rules ink={IVORY} /><Plate at={158}>
  <Laptop body={`red/${String(Math.min(39, Math.max(0, f - 158))).padStart(3, '0')}.jpg`} a="red/039.jpg" b="perspective.jpg" push={185} /></Plate>
  <Captions /></Page>; };

export const Film = () => { const f = useCurrentFrame(); const g = f - (f % 4);
  return <Fonts><AbsoluteFill style={{background: CARBON}}>
    {f < 164 && <Page bg="#B9A88F"><div style={{position: 'absolute', inset: 0, transform: `translateY(${48 * (1 - prog(f, 0, 18))}px)`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1.1 - 0.08 * prog(f, 0, 18)})`}}><Seq dir="graphite" i={fours(f)} n={42} /><Grain /></div></div><Captions /></Page>}
    {at(f, 158, 210) && <Razor at={158} edge={IVORY}><Red /></Razor>}
    {at(f, 210, 270) && <Page bg={IVORY}><Rules ink={CARBON} /><Plate at={0}><Laptop body="vision.jpg" a="vision.jpg" b="reflection.jpg" push={249} /></Plate></Page>}
    {at(f, 270, 330) && <Essays />}
    {at(f, 330, 360) && <Page bg={CARBON}><Rules ink={IVORY} /><Plate at={330}><Seq dir="ww" i={f - 330} n={30} pos="50% 62%" /></Plate></Page>}
    {at(f, 360, 510) && <Page bg={IVORY}><Rules ink={CARBON} /><Plate at={360}><Seq dir="painting" i={fours(f - 360)} n={38} /><Grain /></Plate></Page>}
    {at(f, 510, 540) && <Page bg={CARBON}><Rules ink={IVORY} /><Plate at={510}><Pic src="pulo_poster.jpg" pos="0% 50%" /></Plate></Page>}
    {at(f, 540, 675) && <Page bg={IVORY}><Rules ink={CARBON} /><Pulo /></Page>}
    {at(f, 675, 720) && <Page bg={CARBON}><Rules ink={IVORY} /><Plate at={675}><Pic src="batch_title.jpg" /></Plate></Page>}
    {at(f, 720, 870) && <Page bg={IVORY}><Rules ink={CARBON} /><Batch /></Page>}
    {at(f, 870, 960) && <Page bg={CARBON}><Rules ink={IVORY} /><Plate at={870}><Pic src="saligan.jpg" /></Plate>
      <div style={{position: 'absolute', left: X0, top: Y0, width: W, height: 44 * U}}><Razor at={923} edge={CARBON} w={W} h={44 * U}><div style={{position: 'absolute', left: -X0, top: -Y0}}><Plate at={923}><div style={{position: 'absolute', inset: 0, background: '#fff'}}><Img src={staticFile('charter.jpg')} style={{position: 'absolute', left: 0, top: 146, width: W}} /></div></Plate></div></Razor></div></Page>}
    {at(f, 960, 1110) && <Page bg={IVORY}><Rules ink={CARBON} rows={[6, 25, 26, 50]} />
      <Plate at={960} h={19 * U}><Seq dir="kpA" i={fours(f - 960)} n={38} /></Plate>
      {f >= 1002 && f < 1080 && <Plate at={1002} y={26 * U} h={24 * U}><Seq dir="kpB" i={fours(f - 1002)} n={30} /></Plate>}
      {f >= 1062 && <Plate at={1062} y={26 * U} h={24 * U}><Seq dir="kpC" i={fours(f - 1062)} n={14} /></Plate>}</Page>}
    {at(f, 1110, 1260) && <Table />}
    {at(f, 1260, 1530) && <Kinetic />}
    {at(f, 1530, 1590) && <Page bg={IVORY}><Rules ink={CARBON} /><Plate at={1530}><Seq dir="ganache" i={Math.floor((f - 1530) / 2)} n={30} pos="50% 30%" /></Plate></Page>}
    {at(f, 1590, 1770) && <Page bg={CARBON}><Rules ink={IVORY} /><Store /></Page>}
    {f >= 1770 && <End />}
    {f >= 210 && <Captions />}
  </AbsoluteFill></Fonts>; };
/** Mer-Nel's: first the lit window, then the plate opens upward to the sign */
const Store = () => { const f = useCurrentFrame(); const o = 22 * U * (1 - prog(f, 1634, 18));
  return <div style={{position: 'absolute', inset: 0, clipPath: `inset(${Y0 + o}px 0 0 0)`}}><Plate at={1590}><Seq dir="store" i={fours(f - 1590)} n={46} /></Plate></div>; };
