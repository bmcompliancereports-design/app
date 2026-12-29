/* The loom's pattern book: turns two names into a weave, and draws letters on the thread grid. */
(typeof window === 'undefined' ? globalThis : window).Draft = (() => {
'use strict';
const G = {
A:[.66,'n.33,0,.04,1','d.33,0,.60,1','b.14,.5,.66','f.04,1','F.60,1'],B:[.56,'s.12,0,1','b.04,.3,0','b.04,.32,.47','b.04,.3,1','o.28,.235,.21,.235,-.25,.25','o.29,.735,.25,.265,-.25,.25'],
C:[.62,'o.34,.5,.31,.5,.1,.9'],D:[.66,'s.12,0,1','b.04,.3,0','b.04,.3,1','o.28,.5,.35,.5,-.25,.25'],E:[.54,'s.12,0,1','b.04,.5,0','b.12,.4,.48','b.04,.52,1','v.5,0,.16','v.4,.4,.57','v.52,.82,1'],
F:[.52,'s.12,0,1','b.04,.5,0','b.12,.4,.48','v.5,0,.16','v.4,.4,.57','F.12,1'],G:[.68,'o.34,.5,.31,.5,.1,.93','s.57,.55,.9','b.46,.66,.55'],H:[.68,'s.12,0,1','s.56,0,1','b.12,.56,.48','F.12,0','F.12,1','F.56,0','F.56,1'],
I:[.24,'s.12,0,1','F.12,0','F.12,1'],J:[.42,'s.30,0,.78','F.30,0','o.17,.78,.13,.22,.25,.5','b.16,.24,1'],K:[.64,'s.12,0,1','F.12,0','F.12,1','n.54,0,.14,.56','d.27,.40,.56,1','f.54,0','F.56,1'],L:[.52,'s.12,0,1','F.12,0','b.04,.5,1','v.5,.8,1'],
M:[.82,'t.08,0,1','d.12,0,.40,.86','n.70,0,.42,.86','s.70,0,1','f.08,1','F.70,1','b.0,.14,0','b.66,.78,0'],N:[.7,'t.08,0,1','d.12,0,.60,1','t.62,0,1','f.08,1','f.62,0','b.0,.14,0'],O:[.72,'o.36,.5,.33,.5,0,1'],P:[.54,'s.12,0,1','b.04,.3,0','b.12,.3,.54','F.12,1','o.28,.27,.23,.27,-.25,.25'],
Q:[.72,'o.36,.5,.33,.5,0,1','d.38,.72,.6,1.12'],R:[.62,'s.12,0,1','b.04,.3,0','b.12,.3,.52','F.12,1','o.28,.26,.22,.26,-.25,.25','d.3,.52,.54,1','F.54,1'],S:[.54,'o.27,.25,.2,.25,.42,1.0','o.27,.25,.2,.25,.42,.8','o.27,.75,.23,.25,-.12,.6','d.12,.30,.42,.68'],
T:[.6,'s.30,0,1','b.02,.58,0','v.02,0,.17','v.58,0,.17','F.30,1'],U:[.66,'s.12,0,.7','t.56,0,.7','F.12,0','f.56,0','o.33,.68,.23,.32,.25,.5','o.33,.68,.23,.32,0,.25'],V:[.64,'d.08,0,.32,1','n.58,0,.33,1','F.08,0','f.58,0'],W:[.9,'d.08,0,.28,1','n.46,.1,.29,1','d.44,.1,.62,1','n.84,0,.63,1','F.08,0','f.84,0'],
X:[.64,'d.1,0,.54,1','n.54,0,.1,1','F.1,0','f.54,0','f.1,1','F.54,1'],Y:[.62,'d.08,0,.31,.55','n.56,0,.32,.55','s.31,.52,1','F.08,0','f.56,0','F.31,1'],Z:[.56,'b.06,.5,0','d.44,0,.1,1','b.06,.52,1','v.06,0,.16','v.52,.82,1'],
'&':[.74,'o.3,.23,.16,.23,0,1','d.2,.34,.6,1','o.27,.74,.22,.26,.25,.95','n.62,.5,.44,.94'],' ':[.3],
0:[.62,'o.31,.5,.29,.5,0,1'],1:[.36,'s.2,0,1','n.2,0,.03,.2','F.2,1'],2:[.56,'o.27,.26,.23,.26,.5,1.1','d.45,.38,.1,.97','b.04,.5,1','v.5,.82,1'],3:[.54,'o.25,.25,.21,.25,.55,1.25','o.26,.74,.24,.26,-.25,.45'],4:[.62,'s.44,0,1','n.44,0,.04,.7','b.02,.6,.7','F.44,1'],
5:[.54,'b.1,.48,0','t.1,0,.46','o.26,.69,.25,.31,-.36,.42','v.48,0,.1'],6:[.58,'o.3,.68,.26,.32,0,1','o.44,.5,.4,.5,.5,.73'],7:[.54,'b.04,.5,0','d.46,0,.2,1','v.04,0,.17'],8:[.56,'o.28,.25,.21,.25,0,1','o.28,.74,.25,.26,0,1'],9:[.58,'o.28,.32,.26,.32,0,1','o.14,.5,.4,.5,0,.23'],
'-':[.36,'b.04,.32,.55'],'.':[.18,'b.02,.16,.94','b.02,.16,1'],"'":[.16,'t.08,0,.2'],'’':[.16,'t.08,0,.2'],'+':[.5,'b.04,.46,.5','t.25,.29,.71']};
/* A mark given as a picture is woven too. art(h) hands back its threads at any height. */
let art = null;
/* Letters outside the pattern book are drawn once in a serif and read onto the grid. */
function drawn(c, h) { if (typeof document === 'undefined') return null; const f = Math.max(1, Math.round(120 / h)), H = Math.round(h * 1.48), up = Math.round(h * .34), v = document.createElement('canvas'), F = `700 ${h * f * 1.4}px Georgia, "Noto Serif", serif`; let x = v.getContext('2d'); x.font = F; const w = Math.max(2, Math.ceil(x.measureText(c).width / f)); v.width = w * f; v.height = H * f; x = v.getContext('2d', { willReadFrequently: true }); x.font = F; x.fillText(c, 0, (up + h) * f); const D = x.getImageData(0, 0, v.width, v.height).data, P = []; for (let y = 0; y < H; y++) for (let i = 0; i < w; i++) if (D[(((y + .5) * f | 0) * v.width + ((i + .5) * f | 0)) * 4 + 3] > 110) P.push([i, y - up]); return { w, P }; }
const inkCache={};
function ink(text,h){const key=text+h;if(inkCache[key])return inkCache[key];if(text==='\u0001'&&art)return inkCache[key]=art(h);const T=text.toUpperCase().normalize('NFC'),st=Math.max(2,h*.155),th=Math.max(1,h*.045),gap=Math.max(2,Math.round(h*.085));let w=0;const gl=[...T].map(c=>{const d=c.normalize('NFD'),own=G[d[0]]&&!/[^\u0300-\u0303\u0308\u0327]/.test(d.slice(1)),q=own?null:drawn(c,h),g=own?G[d[0]]:q?[q.w/h]:G[' '],o={g,q,x:w,m:own?d.slice(1):''};w+=Math.round(g[0]*h)+gap;return o});w-=gap;const up=Math.round(h*.34),H=h+up+Math.round(h*.14),P=new Uint8Array(w*H);
  const put=(x,y)=>{x=Math.floor(x);y=Math.floor(y)+up;if(x>=0&&x<w&&y>=0&&y<H)P[y*w+x]=1};
  gl.forEach(({g,q:Q,x:X,m})=>{if(Q)Q.P.forEach(e=>put(X+e[0],e[1]));const box=(x0,y0,x1,y1)=>{for(let y=Math.round(y0);y<Math.max(Math.round(y0)+1,Math.round(y1));y++)for(let x=Math.round(x0);x<Math.max(Math.round(x0)+1,Math.round(x1));x++)put(X+x,y)};
    const dg=(a,b,c,d,t)=>{for(let y=Math.round(b*h);y<Math.round(d*h);y++){const u=(y+.5-b*h)/((d-b)*h),x=(a+(c-a)*u)*h;box(x-t/2,y,x+t/2,y+1)}};
    g.slice(1).forEach(s=>{const k=s[0],n=s.slice(1).split(',').map(Number);
      if(k=='s')box(n[0]*h-st/2,n[1]*h,n[0]*h+st/2,n[2]*h);if(k=='t')box(n[0]*h-th/2,n[1]*h,n[0]*h+th/2,n[2]*h);
      const by=y=>y==0?0:y==1?h-th:y*h-th/2;if(k=='b')box(n[0]*h,by(n[2]),n[1]*h,by(n[2])+th);if(k=='v')box(n[0]*h-th,n[1]*h,n[0]*h,n[2]*h);
      if(k=='f')box(n[0]*h-h*.08,by(n[1]),n[0]*h+h*.08,by(n[1])+th);if(k=='F')box(n[0]*h-h*.125,by(n[1]),n[0]*h+h*.125,by(n[1])+th);
      if(k=='d')dg(n[0],n[1],n[2],n[3],st*1.08);if(k=='n')dg(n[0],n[1],n[2],n[3],th*1.3);
      if(k=='o'){const[cx,cy,rx,ry,a0,a1]=n;for(let y=0;y<h;y++)for(let x=0;x<h;x++){const u=(x+.5)/h-cx,v=(y+.5)/h-cy,o=(u/rx)**2+(v/ry)**2,i=(u/(rx-st/h))**2+(v/(ry-th/h))**2;if(o<=1&&i>1){let a=Math.atan2(v,u)/6.28318;while(a<a0)a+=1;if(a<=a1)put(X+x,y)}}}});
    const mid=g[0]*h/2;if(m.includes('\u0308'))for(const e of[-1,1])box(mid+e*h*.15-st*.4,-h*.24,mid+e*h*.15+st*.4,-h*.24+Math.max(2,st*.75));if(m.includes('\u0302'))for(let q=0;q<h*.16;q++){box(mid-q-th,-h*.28+q,mid-q+th,-h*.28+q+1);box(mid+q-th,-h*.28+q,mid+q+th,-h*.28+q+1)}if(m.includes('\u0327'))box(mid-th,h,mid+th*1.5,h*1.12);if(m.includes('\u0301'))for(let q=0;q<h*.2;q++)box(mid-1+q*.7,-h*.1-q,mid-1+q*.7+Math.max(2,st*(.35+q/(h*.2)*.6)),-h*.1-q+1);if(m.includes('\u0300'))for(let q=0;q<h*.2;q++)box(mid-q*.7,-h*.1-q,mid-q*.7+st*.7,-h*.1-q+1);
    if(m.includes('\u0303'))for(let q=-h*.2;q<h*.2;q++)box(mid+q,-h*.16-Math.sin(q/h*15)*h*.05,mid+q+1,-h*.16-Math.sin(q/h*15)*h*.05+th*1.6)});
  return inkCache[key]={w,H,up,P}}
const nums = n => { const v = [...n.toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '')].map(c => c.charCodeAt(0) - 64); return v.length ? v : [8, 1, 2, 9]; };
const sum = n => nums(n).reduce((a, b) => a + b, 0);
/* Block widths swell and close. Each letter sets how far one swell opens; the name's length sets how often. */
function blocks(name, len, hi, lo = 2) {
  const v = nums(name), n = 4 + v.length % 6, ph = (v[0] % 2) * n / 2, half = []; let t = 0, k = 0;
  while (t < len / 2 + hi) {
    const c = Math.floor((k + ph) / n), a = (v[c % v.length] * 7 + v[(c + 1) % v.length] * 3) % 26 / 25, s = Math.pow(.5 + .5 * Math.cos((k + ph) / n * 6.28318), 1.7);
    const w = Math.max(lo, Math.round(lo + (hi - lo) * s * (.5 + .5 * a) + (v[k % v.length] % 3 === 0 ? 1 : 0))); half.push(w); t += w; k++;
  }
  const par = new Uint8Array(len), m = len / 2; let x = 0;
  half.forEach((w, i) => { const w2 = i ? w : w / 2; for (let j = 0; j < w2; j++, x++) { const r = Math.floor(m + x), l = Math.floor(m - 1 - x); if (r < len) par[r] = i & 1; if (l >= 0) par[l] = i & 1; } });
  return par;
}
const tri = (x, n) => Math.abs(((x % n) + n) % n - n / 2);
/* How the diagonal runs: right, left, zigzag along the row, or zigzag both ways. Chosen by the two names together. */
const TIE = [(x, y) => (x + y) % 6 === 0, (x, y) => ((x - y) % 6 + 6) % 6 === 0, (x, y) => (tri(x, 24) + y) % 6 === 0, (x, y) => (tri(x, 20) + tri(y, 20)) % 5 === 0];
/* Colours by number: 1 indigo, 2 terracotta, 3 ecru, 4 turmeric, 5 moss, 6 stone, 7 bright indigo */
const STEP = 28, THREAD = 8, SECOND = 9;
/* bands: { h, kind: 'pat'|'solid'|'field'|'stripe'|'row', weft, word, s, a, b }. One texel = [weft on top, weft colour, warp colour].
   up = true when row 0 is nearest the weaver, so letters are flipped to read upright from the bench. */
function make(W, bands, A, B, up) {
  const H = bands.reduce((a, b) => a + b.h, 0), D = new Uint8Array(W * H * 4), hi = W * (.12 + (sum(A) % 5) * .025), cols = {}; let y0 = 0;
  const tie = TIE[(sum(A) + sum(B)) % 4], ref = Math.min(W, 150);
  for (const b of bands) {
    b.y = y0; const a = b.a || A, key = a, col = cols[key] || (cols[key] = blocks(a, W, b.a ? 9 : Math.min(hi, 30))), row = b.word ? 0 : blocks(b.b || B, b.h, b.a ? 5 : ref * (.11 + (sum(B) % 5) * .022)); let I = null;
    if (b.word) { let s = b.s || 28; I = ink(b.word, s); while (I.w > W - 14 && s > 8) { s--; I = ink(b.word, s); } I.ox = Math.round((W - I.w) / 2); I.oy = Math.round((b.h - s) / 2) - (up ? Math.round(s * .14) : I.up); b.size = s; }
    for (let y = 0; y < b.h; y++) for (let x = 0; x < W; x++) {
      const Y = y0 + y, i = (Y * W + x) * 4; let u, wf = b.weft || 3;
      if (I) { const p = x - I.ox, q0 = y - I.oy, q = up ? I.H - 1 - q0 : q0, k = q * I.w + p, on = p >= 0 && p < I.w && q >= 0 && q < I.H && I.P[k]; u = on ? !((x * 3 + Y) % 11 === 0 && I.P[k - 1] && I.P[k + 1] && I.P[k - I.w] && I.P[k + I.w]) : false; if (!on && b.field) { u = (x + Y) % 4 < 2; wf = 1; } }
      else if (b.kind === 'field') { u = (x + Y) % 4 < 2; wf = b.weft || 1; }
      else if (b.kind === 'stripe') u = ((x >> 1) + (Y >> 1)) % 2 === 0;
      else if (b.kind === 'solid') u = (x + Y) % 5 !== 0;
      else if (b.kind === 'row') { const edge = y < 1 || y >= b.h - 1; if (edge) { wf = 3; u = (x + Y) % 4 !== 0; } else u = (row[y] ^ col[x]) ? (x + Y) % 5 !== 0 : (x + Y) % 5 === 0; }
      else { const m = tie(x, Y); u = (row[y] ^ col[x]) ? !m : m; }
      const e = !b.noEdge && (x < 3 || x >= W - 3); if (e) u = (x + Y) % 2 === 0;
      D[i] = u ? 255 : 0; D[i + 1] = (e ? THREAD : wf) * STEP; D[i + 2] = (e ? THREAD : b.warp || 1) * STEP; D[i + 3] = 255;
    }
    y0 += b.h;
  }
  return { W, H, D, bands };
}
const line = c => ({ h: 3, kind: 'solid', weft: c || THREAD });
/* A long name takes two rows of letters rather than shrinking until nobody can read it. */
function lines(n, W, s) { if (n === '\u0001' || ink(n, s).w <= W - 14 || !n.includes(' ')) return [n]; const w = n.split(' '); let b = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const m = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (m < d) { d = m; b = i; } } return [w.slice(0, b).join(' '), w.slice(b).join(' ')]; }
/* The couple's cloth, in the order it is woven. */
function couple(W, a, b) {
  const s = Math.round(W * .205), k = Math.min(W, 130), r = x => Math.round(k * x), say = n => { const l = lines(n, W, s); return l.map(word => ({ h: Math.round(s * (l.length > 1 ? 1.4 : 1.75)), word, s })); };
  return [{ h: 6, kind: 'solid', weft: THREAD }, { h: r(.36) }, line(), { h: r(.1), kind: 'field' }, ...say(a), { h: r(.06), kind: 'field' }, line(), { h: r(.52) }, line(SECOND), { h: 6, kind: 'stripe', weft: 3 }, line(SECOND), { h: r(.52) }, line(), { h: r(.1), kind: 'field' }, ...say(b), { h: r(.06), kind: 'field' }, line(), { h: r(.42) }, { h: 4, kind: 'solid', weft: THREAD }];
}
const ROW = 12, GAP = 3;
const guest = g => [{ h: ROW, kind: 'row', weft: g.dye, a: g.key || 'Guest', b: g.key || 'Guest', guest: g }, { h: GAP, kind: 'field' }];
return { set art(f) { art = f; for (const k in inkCache) if (k[0] === '\u0001') delete inkCache[k]; }, get art() { return art; }, lines, make, couple, guest, line, ink, STEP, ROW, GAP };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Draft;
