import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { cl, crit, CUM, ESPRESSO, LINEN, MARK, mix, p, Pt, REST, settle, site, smooth, TANGLE, TERRA, toPath, TOTAL } from './lib';
import hub from '../assets/cap/hub.json';
import band from './lightband.json';

const cap = (s: string) => staticFile('cap/' + s), n3 = (i: number) => String(i).padStart(3, '0');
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
const SUB: React.CSSProperties = { position: 'absolute', left: 130, width: 820, bottom: 1920 - 1449.2, fontFamily: "'Playfair Display'", fontWeight: 400, fontSize: 38, lineHeight: '50px', textAlign: 'center', textWrap: 'balance' } as React.CSSProperties;
type Sub = [number, number, string, ((f: number) => string)?];
const dark = () => LINEN, light = () => ESPRESSO;
const SUBS: Sub[] = [
  [0, 184, 'Two words have *complicated* weddings for decades.', light], [309, 392, 'Does that include the *kids?*', light],
  [673, 832, 'Introducing a more *intelligent* invitation.', dark], [840, 1140, 'Now, your guests, like Ninang Cora, receive an exclusive, *personalized* link.', dark],
  [1153, 1340, 'Her *exact* name. Her *exact* number of reserved seats.', dark], [1349, 1428, 'Zero *confusion.*', dark],
  [1439, 1558, 'She simply pulls the digital *thread...*', dark], [1589, 1692, '...and the invitation *unfolds.*', dark],
  [1710, 1874, 'Flawless weddings start with *flawless* invitations.', (f) => shotAt(f)[4]],
];
const Subtitles: React.FC<{ f: number }> = ({ f }) => { const s = SUBS.find((q) => f >= q[0] && f < q[1]); if (!s) return null;
  const o = Math.min(s[0] === 0 ? 1 : p(f, s[0] - 1, s[0] + 5), s[1] === 1874 || s[1] === 1558 ? 1 : 1 - p(f, s[1] - 6, s[1]));
  const say = (color: string, clip?: string) => <div style={{ ...full, clipPath: clip }}><div style={{ ...SUB, color, opacity: o }}>{s[2].split('*').map((w, i) => i % 2 ? <em key={i}>{w}</em> : w)}</div></div>;
  if (s[0] === 1710) { const [n, a] = shotAt(f), b = (band as Record<string, number[][]>)[n]?.[Math.floor(f - a + 0.01)]; // letters that cross a light panel turn espresso exactly at its edge
    if (b && b[1]) return <>{say(LINEN, `polygon(0 0,${b[0]}px 0,${b[0]}px 100%,0 100%)`)}{say(LINEN, `inset(0 0 0 ${b[1]}px)`)}{say(ESPRESSO, `inset(0 ${1080 - b[1]}px 0 ${b[0]}px)`)}</>; }
  return say(s[3]!(f)); };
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

/* ------------------------------------------------------------------ S5 and S6 */
const Lockup: React.FC<{ f: number }> = ({ f }) => <div style={{ ...DISPLAY, position: 'absolute', left: 0, width: 1080, top: 812, color: LINEN }}>
  <Rise f={f} at={539}>The guessing game</Rise><Rise f={f} at={584}><span style={ITAL}>ends today.</span></Rise></div>;
const ORDER = ['hamog', 'intramuros', 'habi', 'amalfi', 'hardin', 'escolta', 'piedra'];
const HC = { x: 207, y: 535 }, SMAX = 6.5;
const Hub: React.FC<{ f: number }> = ({ f }) => {
  const up = p(f, 673, 697), down = p(f, 696, 768), hem = f < 696 ? mix(REST, 285, smooth(up)) : mix(285, 1346, smooth(down)), sg = f < 696 ? 90 * Math.sin(Math.PI * up) : -70 * Math.sin(Math.PI * down) * (1 - down) ;
  const u = p(f, 800, 840), S = Math.exp(Math.log(SMAX) * (0.02 * p(f, 740, 800) + 0.98 * (0.62 * smooth(u) + 0.38 * u * u))), fx = (540 - SMAX * HC.x) / (1 - SMAX), fy = (960 - SMAX * HC.y) / (1 - SMAX);
  const cam: React.CSSProperties = { ...full, transform: `translate(${fx * (1 - S)}px,${fy * (1 - S)}px) scale(${S})`, transformOrigin: '0 0' };
  const cover = (id: string) => { const c = hub.find((h) => h.id === id)!.clip, at = 709 + ORDER.indexOf(id) * 5, k = site(p(f, at, at + 34)); return f < at ? null : <Img key={id} src={cap(`cover-${id}.png`)} style={{ position: 'absolute', left: c.x * 2, top: c.y * 2, width: c.width * 2, height: c.height * 2, opacity: p(f, at, at + 7), transform: `translateY(${(1 - k) * 96}px)${id === 'habi' ? ` rotate(${smooth(u)}deg)` : ''}` }} />; };
  const cloth = `M-10 ${hem}Q540 ${hem + sg * 2} 1090 ${hem}V1930H-10Z`;
  return <AbsoluteFill style={{ background: LINEN }}>
    <div style={cam}><Img src={cap('hub-page.jpg')} style={full} />{ORDER.filter((i) => i !== 'habi' || f < 760).map(cover)}</div>
    <svg width={1080} height={1920} style={full}><path d={cloth} fill={ESPRESSO} /></svg>
    <Thread d={sag(hem, sg)} />
    {f >= 760 && <div style={cam}><div style={{ position: 'absolute', left: HC.x - 9, top: HC.y - 158, width: 18, height: 316, background: '#1B2744' }} />{cover('habi')}</div>}
    {up < 1 && <div style={{ ...full, height: REST, background: ESPRESSO, transform: `translateY(${-1130 * up ** 1.5}px)` }}><Lockup f={f} /></div>}
    {up < 0.02 && <Thread d={sag(REST, 0)} />}
  </AbsoluteFill>;
};

/* ------------------------------------------------------------------ S7 to S9 */
const LINK = '?guest=Ninang+Cora&seats=3';
const Shot: React.FC<{ src: string; z: number; cx: number; cy: number; ox?: number; oy: number; w?: number; h?: number }> = ({ src, z, cx, cy, ox = 540, oy, w = 540, h = 960 }) =>
  <Img src={src} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: `translate(${ox - cx * z}px,${oy - cy * z}px) scale(${z})` }} />;
const LinkShot: React.FC<{ f: number }> = ({ f }) => {
  const g = 1 + 0.018 * p(f, 840, 1153) + 0.02 * (1 - site(p(f, 840, 880))), n = Math.floor(cl((f - 880) / 5) === 0 ? 0 : mix(1, LINK.length, p(f, 880, 1010))), k = smooth(p(f, 878, 1012));
  return <AbsoluteFill style={{ background: '#10182B' }}><div style={{ ...full, transform: `scale(${g})`, transformOrigin: '540px 920px' }}>
    <Shot src={cap(f < 1020 ? 'habiA.jpg' : 'habiB.jpg')} z={3.24} cx={270} cy={653} oy={976} />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 877, textAlign: 'center', fontFamily: 'Inter', fontWeight: 500, fontSize: 44, lineHeight: '56px', color: LINEN, whiteSpace: 'pre' }}>{LINK.split('').map((c, i) => <span key={i} style={{ opacity: i < n ? 1 : 0 }}>{c}</span>)}</div>
    <Thread d={sag(940, 0, mix(-900, 212, smooth(p(f, 940, 1016))), mix(-20, 868, k))} draw={f < 862 ? 0 : 1} />
  </div></AbsoluteFill>;
};
const NameShot: React.FC<{ f: number }> = ({ f }) => { const m = smooth(p(f, 1235, 1300)), z = mix(3.88 + 0.12 * p(f, 1153, 1235), 4.4, m) + 0.03 * p(f, 1300, 1348); return <AbsoluteFill style={{ background: '#10182B' }}><Shot src={cap('habiB.jpg')} z={z} cx={270} cy={mix(699, 743, m)} oy={mix(900, 985, m)} /></AbsoluteFill>; };
const Reply: React.FC<{ f: number }> = ({ f }) => { const z = 2.6 * (1 + 0.02 * p(f, 1349, 1438)); return <AbsoluteFill style={{ background: '#0B101B' }}><Shot src={cap('reply.jpg')} z={z} cx={0} cy={640} ox={0} oy={1440} /></AbsoluteFill>; };

/* ------------------------------------------------------------------ S10 to S12 */
const Cord: React.FC<{ f: number }> = ({ f }) => <AbsoluteFill style={{ background: '#10182B' }}><Shot src={cap(`cord/${n3(cl(Math.floor(f - 1439 + 0.01), 0, 149))}.jpg`)} w={336} h={600} z={3.343 + 0.09 * p(f, 1439, 1588)} cx={168} cy={300} oy={945} /></AbsoluteFill>;
const Loom: React.FC<{ f: number }> = ({ f }) => { const k = smooth(p(f, 1684, 1714)), z = mix(2.56 + 0.02 * p(f, 1589, 1684), 2.04, k); return <AbsoluteFill style={{ background: '#0B101B' }}><Shot src={cap(`loom/${n3(cl(Math.floor(f - 1589 + 0.01), 0, 120))}.jpg`)} z={z} cx={0} cy={0} ox={mix(mix(540 - 270 * z, -20, smooth(p(f, 1589, 1613))), 540 - 270 * z, k)} oy={0} /></AbsoluteFill>; };

/* ------------------------------------------------------------------ S13: one direction, one speed */
type Burst = [string, number, number, number, string];
const LEN: [string, number, string][] = [['habi', 28, LINEN], ['hamog', 27, ESPRESSO], ['escolta', 25, LINEN], ['amalfi', 23, LINEN], ['hardin', 22, LINEN], ['intramuros', 20, LINEN], ['piedra', 19, ESPRESSO]];
const BURST: Burst[] = LEN.map(([n, l, c], i) => { const a = 1710 + LEN.slice(0, i).reduce((s, q) => s + q[1], 0); return [n, a, l, i, c]; });
const shotAt = (f: number) => BURST.find((b) => f < b[1] + b[2] - 0.01) || BURST[6];
const Opening: React.FC<{ f: number }> = ({ f }) => {
  const [n, a, l] = shotAt(f), k = Math.floor(f - a + 0.01), edge = k < 2 || k >= l - 2;
  const one = (i: number, o: number) => <Img key={i} src={cap(`open-${n}/${n3(i)}.jpg`)} style={{ ...full, opacity: o, transform: `scale(${1.02 + 0.0036 * i})`, transformOrigin: '540px 760px' }} />;
  return <AbsoluteFill style={{ background: ESPRESSO }}>{one(k, 1)}{edge && one(k + 1, 0.5)}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ S14 */
const End: React.FC<{ f: number }> = ({ f }) => { const c: React.CSSProperties = { position: 'absolute', left: 0, width: 1080, textAlign: 'center', color: LINEN, fontFamily: 'Inter' };
  return <AbsoluteFill style={{ background: ESPRESSO }}>
    <div style={{ ...DISPLAY, ...c, fontFamily: DISPLAY.fontFamily, top: 716 }}><Rise f={f} at={1869} dur={28}>G. Studio <span style={ITAL}>Unfold.</span></Rise></div>
    <div style={{ ...c, top: 846, fontSize: 36, lineHeight: '50px' }}><Rise f={f} at={1874} dur={28}>Experience all seven live.</Rise></div>
    <div style={{ ...c, top: 976, fontSize: 46, lineHeight: '60px', fontWeight: 500 }}><Rise f={f} at={1879} dur={28}>unfold-gstudioph.netlify.app</Rise></div>
    <Thread d={sag(1052, 0, 218, 862)} len={644} draw={site(p(f, 1928, 1961)) * p(f, 1927, 1930)} />
    <div style={{ ...c, top: 1138, fontSize: 40, lineHeight: '56px', fontWeight: 500, letterSpacing: '.08em' }}><Rise f={f} at={1884} dur={28}>COMMENT “UNFOLD”</Rise></div>
  </AbsoluteFill>; };

export const Film: React.FC = () => {
  const f = useF();
  const scene = f < 538.5 ? <Act1 f={f} /> : f < 673 ? <AbsoluteFill style={{ background: ESPRESSO }}><Lockup f={f} /><Thread d={sag(REST, 0)} /></AbsoluteFill> : f < 840 ? <Hub f={f} /> : f < 1153 ? <LinkShot f={f} /> : f < 1349 ? <NameShot f={f} /> : f < 1439 ? <Reply f={f} /> : f < 1589 ? <Cord f={f} /> : f < 1710 ? <Loom f={f} /> : f < 1874 ? <Opening f={f} /> : <End f={f} />;
  return <AbsoluteFill style={{ background: ESPRESSO, overflow: 'hidden', width: 1080, height: 1920 }}>{scene}<Subtitles f={f} /></AbsoluteFill>;
};
