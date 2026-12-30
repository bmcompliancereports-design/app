import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { cl, crit, CUM, ESPRESSO, LINEN, MARK, mix, p, Pt, REST, settle, site, smooth, TANGLE, TERRA, toPath, TOTAL } from './lib';
import { about, board, breathe, CARD, cam3, card7, cover1, ENVELOPE, FILE, GRID, lift, part, photo, push4, Rect, SEVEN, START, thread, toScreen, which7 } from './geo';

const n3 = (i: number) => String(i).padStart(3, '0');
const full: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 };
/** Film time in 60 fps frames, whatever the composition's own rate. */
const useF = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(); return (f / fps) * 60; };

/* ------------------------------------------------------------------ the thread */
const Thread: React.FC<{ d: string; len?: number; draw?: number }> = ({ d, len, draw = 1 }) => draw <= 0 ? null : (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ ...full, overflow: 'visible' }}>
    <path d={d} fill="none" stroke={TERRA} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" {...(len ? { strokeDasharray: `${len} ${len + 20}`, strokeDashoffset: len * (1 - draw) } : {})} />
  </svg>);
const sag = (y: number, s: number, x0 = -60, x1 = 1140) => `M${x0} ${y}Q${(x0 + x1) / 2} ${y + s * 2} ${x1} ${y}`;

/* ------------------------------------------------------------------ type */
const LIGHT = '#FBF9F4';
/** One style object, never scaled. Georgia's baseline sits 11.7px above the bottom of a 50px line, so the last baseline is y=1440. */
const SUB: React.CSSProperties = { position: 'absolute', left: 130, width: 820, bottom: 1920 - 1451.7, fontFamily: "'Georgia Real'", fontWeight: 400, fontSize: 38, lineHeight: '50px', textAlign: 'center', textWrap: 'balance' } as React.CSSProperties;
type Sub = [number, number, string, string, number?];
const SUBS: Sub[] = [
  [0, 184, 'Two words have *complicated* weddings for decades.', ESPRESSO], [309, 392, 'Does that include the *kids?*', ESPRESSO],
  [673, 832, 'Introducing a more *intelligent* invitation.', LIGHT], [840, 1140, 'Now, your guests, like Ninang Cora, receive an exclusive, *personalized* link.', LIGHT],
  [1153, 1340, 'Her *exact* name. Her *exact* number of reserved seats.', LIGHT], [1349, 1426, 'Zero *confusion.*', LIGHT],
  [1439, 1558, 'She simply pulls the digital *thread...*', LIGHT], [1589, 1694, '...and the invitation *unfolds.*', LIGHT, 420], [1710, 1874, 'Flawless weddings start with *flawless* invitations.', LIGHT],
];
const Subtitles: React.FC<{ f: number }> = ({ f }) => { const s = SUBS.find((q) => f >= q[0] && f < q[1]); if (!s) return null;
  const o = Math.min(s[0] === 0 ? 1 : p(f, s[0] - 1, s[0] + 5), s[1] === 1874 || s[1] === 1558 ? 1 : 1 - p(f, s[1] - 6, s[1]));
  return <div style={{ ...SUB, ...(s[4] ? { bottom: 1920 - s[4] - 11.7 } : {}), color: s[3], opacity: o }}>{s[2].split('*').map((w, i) => i % 2 ? <em key={i}>{w}</em> : w)}</div>; };
const Rise: React.FC<{ f: number; at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, at, dur = 30, children, style }) => { const k = site(p(f, at, at + dur)); return <div style={{ overflow: 'hidden', padding: '14px 0 26px', margin: '-14px 0 -26px', ...style }}><div style={{ transform: `translateY(${(1 - k) * 105}%)`, opacity: p(f, at - 1, at + 4) }}>{children}</div></div>; };
const DISPLAY: React.CSSProperties = { fontFamily: "Bodoni,'Playfair Display'", fontWeight: 400, fontSize: 84, lineHeight: '100px', letterSpacing: '-.01em', textAlign: 'center' };
const ITAL: React.CSSProperties = { fontFamily: "'Playfair Display'", fontStyle: 'italic', color: TERRA };

/* ------------------------------------------------------------------ ACT 1: S1 to S4 */
const drawn = (f: number) => {
  const k: [number, number][] = [[205, 0], [271, MARK.under], [309, MARK.under], [378, MARK.kids], [404, MARK.kids + 40], [446, MARK.rel], [471, TOTAL]];
  if (f >= 471) return 1; if (f <= 205) return 0;
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) { const u = p(f, k[i - 1][0], k[i][0]); return mix(k[i - 1][1], k[i][1], i === 1 ? site(u) * 0.55 + smooth(u) * 0.45 : smooth(u)) / TOTAL; } return 1;
};
const Act1: React.FC<{ f: number }> = ({ f }) => {
  const push = 1 + 0.05 * p(f, 0, 204) + 0.022 * p(f, 204, 497), t = Math.max(0, (f - 497) / 60);
  const fall = (d: number, r: number): string => { const s = Math.max(0, t - d); return `translateY(${15500 * s * s}px) rotate(${r * s * 34}deg)`; };
  const cam: React.CSSProperties = { ...full, transform: `scale(${push})`, transformOrigin: '540px 860px' };
  const fam = site(p(f, 205, 235)), n1 = site(p(f, 309, 333)), n2 = site(p(f, 404, 428));
  const note: React.CSSProperties = { position: 'absolute', fontFamily: "'Playfair Display'", fontStyle: 'italic', color: ESPRESSO, whiteSpace: 'nowrap', transformOrigin: '50% 50%' };
  const addr: React.CSSProperties = { ...DISPLAY, position: 'absolute', left: 0, width: 1080, fontSize: 150, lineHeight: '170px', color: ESPRESSO };
  const pts: Pt[] = t <= 0 ? TANGLE : TANGLE.map((q, i) => { const u = CUM[i] / TOTAL, tx = -60 + 1200 * u, kx = crit(t, 10.5), ky = settle(t, 9.5), rest = 1 - smooth(p(f, 526, 538)); return [mix(q[0], tx, kx), REST + (q[1] - REST) * (1 - ky) * rest + 60 * Math.sin(Math.PI * u) * t * 9 * Math.exp(-t * 11) * rest]; });
  const edge = mix(-80, 2060, p(f, 500, 528) ** 1.75), bow = 90 * (1 - p(f, 512, 528));
  return <AbsoluteFill style={{ background: LINEN }}>
    <div style={cam}><Img src={staticFile('baked/paper.jpg')} style={{ ...full, left: -60, top: -107, width: 1200, height: 2134 }} />
      <div style={{ ...addr, top: 660, transform: fall(0, -0.35) }}>Ninang Cora</div>
      {f >= 205 && <div style={{ ...addr, top: 848, clipPath: `inset(-20% ${(1 - fam) * 100}% -20% 0)`, transform: t > 0 ? fall(0.01, 0.4) : `translateX(${(1 - fam) * -34}px)` }}>&amp; Family</div>}
      {f >= 309 && <div style={{ ...note, left: 612, top: 474, fontSize: 68, opacity: p(f, 308, 316), transform: `${t > 0 ? fall(0.03, 0.9) : `translateY(${(1 - n1) * 26}px)`} rotate(-5deg)` }}>the kids?</div>}
      {f >= 404 && <div style={{ ...note, left: 176, top: 1166, fontSize: 68, opacity: p(f, 403, 411), transform: `${t > 0 ? fall(0, -0.7) : `translateY(${(1 - n2) * 26}px)`} rotate(3deg)` }}>extended relatives?</div>}
      {t <= 0 && <Thread d={toPath(TANGLE)} len={TOTAL} draw={drawn(f)} />}
    </div>
    {f >= 500 && <svg width={1080} height={1920} style={full}><path d={`M-10 -10H1090V${edge}Q540 ${edge + bow * 2} -10 ${edge}Z`} fill={ESPRESSO} /></svg>}
    {t > 0 && <Thread d={toPath(pts)} />}
  </AbsoluteFill>;
};

/* ------------------------------------------------------------------ S5, locked */
const Lockup: React.FC<{ f: number }> = ({ f }) => <div style={{ ...DISPLAY, position: 'absolute', left: 0, width: 1080, top: 812, color: LINEN }}>
  <Rise f={f} at={539}>The guessing game</Rise><Rise f={f} at={584}><span style={ITAL}>ends today.</span></Rise></div>;

/* ------------------------------------------------------------------ the stage and its objects */
const v2 = (s: string) => staticFile('cap/v2/' + s);
const Stage: React.FC<{ o?: number }> = ({ o = 1 }) => <Img src={staticFile('baked/stage.png')} style={{ ...full, opacity: o }} />;
const box = (r: Rect): React.CSSProperties => ({ position: 'absolute', left: 0, top: 0, width: r.w, height: r.h, transform: `translate(${r.x}px,${r.y}px)`, transformOrigin: '0 0' });
/** The baked shadow is 840x1040 around a 600x800 card. */
const Shadow: React.FC<{ r: Rect; o?: number }> = ({ r, o = 1 }) => <Img src={staticFile('baked/shadow.png')} style={{ ...box({ x: r.x - r.w * 0.2, y: r.y - r.h * 0.15, w: r.w * 1.4, h: r.h * 1.3 }), opacity: o }} />;
const Cover: React.FC<{ id: string; r: Rect; o?: number; shadow?: number }> = ({ id, r, o = 1, shadow = 1 }) => o <= 0 ? null : <div style={{ opacity: o }}><Shadow r={r} o={shadow} /><Img src={v2(FILE[id] + '.webp')} style={{ ...box(r), borderRadius: 8 }} /></div>;
const Line: React.FC<{ f: number }> = ({ f }) => { const t = thread(f); return t ? <Thread d={sag(t.y, t.sag || 0, t.x0, t.x1)} /> : null; };

/* ------------------------------------------------------------------ SHOTS 1 and 2: the collection becomes her link */
const Collection: React.FC<{ f: number }> = ({ f }) => <AbsoluteFill style={{ background: ESPRESSO }}><Stage o={smooth(p(f, 676, 740))} />
  {GRID.map(([id], i) => { const c = cover1(i, f); return i < 6 && f >= 690 + i * 6 ? <Cover key={id} id={id} r={c.r} o={c.o * c.dim} /> : null; })}
  {f >= 726 && <Cover id="habi" r={about(photo(f), breathe(f))} o={cover1(6, f).o} />}
  <div style={{ ...full, transform: `translateY(${lift(f)}px)` }}><Lockup f={f} /></div><Line f={f} /></AbsoluteFill>;
const Link: React.FC<{ f: number }> = ({ f }) => {
  const b = board(f), ph = photo(f), open = part(f), ropeY = ph.y + ph.h * 0.507, name = smooth(p(f, 898, 950)) * 0.7 + site(p(f, 898, 950)) * 0.3;
  const half = (top: boolean) => <div style={{ ...full, clipPath: top ? `inset(0 0 ${1920 - ropeY}px 0)` : `inset(${ropeY}px 0 0 0)`, transform: `translateY(${top ? -open : open}px)` }}><Img src={v2(FILE.habi + '.webp')} style={{ ...box(ph), borderRadius: 8 * (1 - p(f, 1118, 1130)) }} /></div>;
  return <AbsoluteFill style={{ background: ESPRESSO }}><Stage /><div style={{ ...full, transform: `scale(${breathe(f)})`, transformOrigin: '540px 770px' }}>
    <Shadow r={b} /><div style={{ ...full, clipPath: `inset(${b.y}px ${1080 - b.x - b.w}px ${1920 - b.y - b.h}px ${b.x}px round 8px)` }}>
      <div style={{ ...full, background: LIGHT }} />
      <div style={{ position: 'absolute', left: 200, top: 1132, fontFamily: DISPLAY.fontFamily, fontSize: 72, lineHeight: '84px', letterSpacing: '-.01em', color: ESPRESSO, whiteSpace: 'pre', opacity: 1 - p(f, 1116, 1123) }}>For <span style={{ display: 'inline-block', clipPath: `inset(-20% ${(1 - name) * 100}% -20% 0)` }}>Ninang Cora</span></div>
      <div style={{ position: 'absolute', left: 200, top: 1230, fontFamily: 'Inter', fontSize: 34, lineHeight: '44px', color: 'rgba(33,29,25,.65)', opacity: 1 - p(f, 1116, 1123) }}>habi-loom.vercel.app</div>
      {open > 0 && <Img src={v2('habi-card.png')} style={box(CARD)} />}{open > 0 ? <>{half(true)}{half(false)}</> : <Img src={v2(FILE.habi + '.webp')} style={{ ...box(ph), borderRadius: 8 * (1 - p(f, 1118, 1130)) }} />}
    </div></div><Line f={f} /></AbsoluteFill>; };

/* ------------------------------------------------------------------ SHOT 3: name, then seats */
const Name: React.FC<{ f: number }> = ({ f }) => { const { s } = cam3(f), y = toScreen(CARD.y, f), r = { x: 540 - 420 * s, y, w: 840 * s, h: 1120 * s }; return <AbsoluteFill style={{ background: ESPRESSO }}><Stage /><Shadow r={r} /><Img src={v2('habi-card.png')} style={{ ...box({ x: r.x, y, w: 840, h: 1120 }), transform: `translate(${r.x}px,${y}px) scale(${s})`, borderRadius: 8 / s }} /><Line f={f} /></AbsoluteFill>; };

/* ------------------------------------------------------------------ SHOT 4: the envelope answers, then opens into cloth */
const Envelope: React.FC<{ f: number }> = ({ f }) => {
  const g = push4(f), e = ENVELOPE, fall = p(f, 1369, 1380) ** 1.6, up = site(p(f, 1374, 1390)), t: React.CSSProperties = { ...DISPLAY, position: 'absolute', left: 0, width: 840, fontSize: 116, lineHeight: '130px', color: ESPRESSO }, ln = thread(f), b = p(f, 1427, 1440), h = b <= 0 ? 0 : 4 + 1500 * b ** 2.1, bow = Math.min(150, h * 0.4) * (1 - b);
  return <AbsoluteFill style={{ background: ESPRESSO }}><Stage /><div style={{ ...full, transform: `scale(${g})`, transformOrigin: '540px 770px' }}><Shadow r={e} /><div style={{ ...box(e), borderRadius: 8, overflow: 'hidden', background: LINEN }}>
      <Img src={staticFile('baked/paper.jpg')} style={{ position: 'absolute', left: 0, top: -72, width: 840, height: 1494 }} />
      <div style={{ ...t, top: 196 }}>Ninang Cora</div>
      {fall < 1 && <div style={{ ...t, top: 330, transform: `translateY(${fall * 250}px) rotate(${fall * 5}deg)`, opacity: 1 - p(f, 1373, 1380) }}>&amp; Family</div>}
      {f >= 1374 && <div style={{ position: 'absolute', left: 0, top: 310, width: 840, height: 143, overflow: 'hidden' }}><div style={{ ...t, ...ITAL, fontVariantNumeric: 'lining-nums', fontSize: 104, top: 4, transform: `translateY(${(1 - up) * 140}px)` }}>3 seats.</div></div>}
    </div></div>
    <Line f={f} />
    {h > 0 && ln && <div style={{ ...full, clipPath: `path('M-10 ${ln.y - h + bow}Q540 ${ln.y - h - bow} 1090 ${ln.y - h + bow}V${ln.y + h - bow}Q540 ${ln.y + h + bow} -10 ${ln.y + h - bow}Z')` }}><Rope f={1439} y={ln.y} /></div>}
  </AbsoluteFill>; };

/* ------------------------------------------------------------------ SHOTS 5 and 6: the cord, and what it was holding */
const RZ = 3.2; // the capture is 344x612 css px with the cord 222 px down
const Rope: React.FC<{ f: number; y?: number }> = ({ f, y = 700 }) => { const z = RZ * (1 + 0.06 * p(f, 1439, 1588)); return <Img src={v2(`cord/${n3(cl(Math.floor(f - 1439 + 0.01), 0, 149))}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: 344, height: 612, transformOrigin: '0 0', transform: `translate(${540 - 172 * z}px,${y - 222 * z}px) scale(${z})` }} />; };
const SPLIT = 622;
const Loom: React.FC<{ f: number }> = ({ f }) => { const z = 2.06 - 0.22 * (0.5 * p(f, 1580, 1712) + 0.5 * smooth(p(f, 1580, 1712))); return <><AbsoluteFill style={{ background: '#0B0F1A' }} /><Img src={v2(`loom/${n3(cl(Math.floor(f - 1589 + 0.01), 0, 120))}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: 640, height: 960, transformOrigin: '0 0', transform: `translate(${540 - 320 * z}px,${1920 - 960 * z}px) scale(${z})` }} /></>; };
const Whisper: React.FC<{ f: number }> = ({ f }) => {
  const q = p(f, 1581, 1613) ** 2, k = p(f, 1699, 1709) ** 1.4, c = card7(0, 1710), r: Rect = { x: mix(0, c.x, k), y: mix(0, c.y, k), w: mix(1080, c.w, k), h: mix(1920, c.h, k) }, s = r.w / 1080, cy = r.y + r.h / 2;
  const side = (top: boolean) => <div style={{ ...full, clipPath: q > 0 ? (top ? `inset(0 0 ${1920 - SPLIT}px 0)` : `inset(${SPLIT}px 0 0 0)`) : undefined, transform: `translateY(${top ? -q * 660 : q * 1340}px)` }}><Rope f={f} /></div>;
  return <AbsoluteFill style={{ background: ESPRESSO }}>
    {k > 0 && <><Stage /><Line f={f} /><Shadow r={r} o={k} /></>}
    {q > 0 && <div style={{ ...full, clipPath: k > 0 ? `inset(${r.y}px ${1080 - r.x - r.w}px ${1920 - r.y - r.h}px ${r.x}px round ${8 * k}px)` : undefined }}><div style={{ ...full, transform: `translate(${r.x + r.w / 2 - 540 * s}px,${cy - mix(960, 1090, k) * s}px) scale(${s})`, transformOrigin: '0 0' }}><Loom f={f} /></div></div>}
    {q < 1 && (q > 0 ? <>{side(true)}{side(false)}</> : side(false))}
  </AbsoluteFill>; };

/* ------------------------------------------------------------------ SHOT 7: seven objects on one thread */
const Seven: React.FC<{ f: number }> = ({ f }) => { const i = which7(f), a = START[i], l = SEVEN[i][1], k = Math.floor(f - a + 0.01), one = (g: number, o: number) => { const r = card7(i, g); return <div style={{ ...full, opacity: o, transform: `rotate(${r.tilt}deg)`, transformOrigin: '540px 770px' }}><Cover id={SEVEN[i][0]} r={r} shadow={o} /></div>; };
  return <AbsoluteFill style={{ background: ESPRESSO }}><Stage /><Line f={f} />{one(a + k, 1)}{(k === 0 || k === l - 1) && one(a + k + 1, 0.5)}</AbsoluteFill>; };

/* ------------------------------------------------------------------ S14 */
const End: React.FC<{ f: number }> = ({ f }) => { const c: React.CSSProperties = { position: 'absolute', left: 0, width: 1080, textAlign: 'center', color: LINEN, fontFamily: 'Inter' };
  return <AbsoluteFill style={{ background: ESPRESSO }}><div style={{ ...full, transform: `scale(${1 + 0.02 * p(f, 1874, 2099)})`, transformOrigin: '540px 960px' }}>
    <div style={{ ...DISPLAY, ...c, fontFamily: DISPLAY.fontFamily, top: 716 }}><Rise f={f} at={1869} dur={28}>G. Studio <span style={ITAL}>Unfold.</span></Rise></div>
    <div style={{ ...c, top: 846, fontSize: 36, lineHeight: '50px' }}><Rise f={f} at={1874} dur={28}>Experience all seven live.</Rise></div>
    <div style={{ ...c, top: 976, fontSize: 46, lineHeight: '60px', fontWeight: 500 }}><Rise f={f} at={1879} dur={28}>unfold-gstudioph.netlify.app</Rise></div>
    <Thread d={sag(1052, 0, 218, 862)} len={644} draw={site(p(f, 1928, 1961)) * p(f, 1927, 1930)} />
    <div style={{ ...c, top: 1138, fontSize: 40, lineHeight: '56px', fontWeight: 500, letterSpacing: '.08em' }}><Rise f={f} at={1884} dur={28}>COMMENT “UNFOLD”</Rise></div>
  </div></AbsoluteFill>; };

export const Film: React.FC = () => {
  const f = useF();
  const scene = f < 538.5 ? <Act1 f={f} /> : f < 673 ? <AbsoluteFill style={{ background: ESPRESSO }}><Lockup f={f} /><Thread d={sag(REST, 0)} /></AbsoluteFill> : f < 840 ? <Collection f={f} /> : f < 1153 ? <Link f={f} /> : f < 1349 ? <Name f={f} /> : f < 1439 ? <Envelope f={f} /> : f < 1710 ? <Whisper f={f} /> : f < 1874 ? <Seven f={f} /> : <End f={f} />;
  return <AbsoluteFill style={{ background: ESPRESSO, overflow: 'hidden', width: 1080, height: 1920 }}>{scene}<Subtitles f={f} /></AbsoluteFill>;
};
