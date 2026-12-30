import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { cl, crit, CUM, ESPRESSO, LINEN, MARK, mix, p, Pt, REST, settle, site, smooth, TANGLE, TERRA, toPath, TOTAL } from './lib';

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
const SUB: React.CSSProperties = { position: 'absolute', left: 130, width: 820, bottom: 1920 - 1449.2, fontFamily: 'Georgia Film', fontWeight: 400, fontSize: 38, lineHeight: '50px', textAlign: 'center', textWrap: 'balance' } as React.CSSProperties;
type Sub = [number, number, string, ((f: number) => string)?];
const light = () => ESPRESSO;
const SUBS: Sub[] = [[0, 184, 'Two words have *complicated* weddings for decades.', light], [309, 392, 'Does that include the *kids?*', light]];
const Subtitles: React.FC<{ f: number }> = ({ f }) => { const s = SUBS.find((q) => f >= q[0] && f < q[1]); if (!s) return null;
  const o = Math.min(s[0] === 0 ? 1 : p(f, s[0] - 1, s[0] + 5), 1 - p(f, s[1] - 6, s[1]));
  return <div style={{ ...SUB, color: s[3]!(f), opacity: o }}>{s[2].split('*').map((w, i) => i % 2 ? <em key={i} style={{ color: TERRA }}>{w}</em> : w)}</div>; };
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
  // f660-1873 is live action and is composited by scripts/hybrid.py; Remotion draws the two locked ends.
  const scene = f < 538.5 ? <Act1 f={f} /> : f < 1874 ? <AbsoluteFill style={{ background: ESPRESSO }}><Lockup f={f} /><Thread d={sag(REST, 0)} /></AbsoluteFill> : <End f={f} />;
  return <AbsoluteFill style={{ background: ESPRESSO, overflow: 'hidden', width: 1080, height: 1920 }}>{scene}<Subtitles f={f} /></AbsoluteFill>;
};
