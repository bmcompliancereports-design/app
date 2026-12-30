// node build.mjs [id ...]   renders 2x masters, 1080 finals, html/, contact sheet and preflight report
import { chromium } from 'playwright'; import sharp from 'sharp'; import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
import { ASSETS, T, A } from './assets.mjs';
const want = process.argv.slice(2), MONO = 24; // decomposition allows 22-24
const b64 = f => fs.readFileSync(f).toString('base64'), n = v => +v.toFixed(2);
for (const d of ['html', 'masters', 'final', 'proof']) fs.mkdirSync(d, { recursive: true });
if (!fs.existsSync('fonts/grain.png')) { const N = 512, B = Buffer.alloc(N * N); let s = 7; for (let i = 0; i < B.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; B[i] = s >> 16 & 255; } await sharp(B, { raw: { width: N, height: N, channels: 1 } }).png().toFile('fonts/grain.png'); }
const CSS = `@font-face{font-family:'IBM Plex Mono';src:url(../fonts/ibm-plex-mono-latin-400-normal.woff2)}
@font-face{font-family:Georgia;src:local('Georgia'),url(../fonts/gelasio-latin-400-normal.woff2)}
@font-face{font-family:Georgia;font-style:italic;src:local('Georgia Italic'),local('Georgia-Italic'),url(../fonts/gelasio-latin-400-italic.woff2)}
:root{--obsidian:${T.obsidian};--charcoal:${T.charcoal};--paper:${T.paper};--vermilion:${T.vermilion}}*{margin:0;box-sizing:border-box}
.canvas{position:relative;overflow:hidden;color:var(--paper)}.canvas>*{position:absolute}.grain{inset:0;background:url(../fonts/grain.png);opacity:.025}
.clip{overflow:hidden}.clip img{position:absolute;max-width:none}.sh{box-shadow:0 34px 70px rgba(8,7,7,.38)}
.headline{font:400 112px/1.08 Georgia,serif;letter-spacing:-.02em}.headline i{font-style:italic;color:var(--em,var(--vermilion))}
.body{font:400 48px/1.35 Georgia,serif}.mono{font:400 ${MONO}px/1.2 'IBM Plex Mono',monospace;letter-spacing:.04em}
.slot{visibility:hidden;border:3px dashed var(--paper);display:grid;place-items:center;font:400 ${MONO}px 'IBM Plex Mono',monospace}`;
const layer = (l, a) => {
  if (l.k === 'img') { const [x, y, w, h] = l.box, iw = l.w * l.s, ih = l.h * l.s;
    return `<div class="clip${l.shadow ? ' sh' : ''}" style="left:${n(x)}px;top:${n(y)}px;width:${n(w)}px;height:${n(h)}px${l.rot ? `;transform:rotate(${l.rot}deg)` : ''}${l.r ? `;border-radius:${l.r}` : ''}"><img src="../${l.f}" style="left:${n(l.cx - l.ax * l.s - x)}px;top:${n(l.cy - l.ay * l.s - y)}px;width:${n(iw)}px;height:${n(ih)}px" alt=""></div>`; }
  if (l.k === 'txt') return `<div class="t ${l.cls}" style="left:${l.x}px;top:${l.y}px;width:${l.w}px${l.size ? `;font-size:${l.size}px` : ''}${l.align ? `;text-align:${l.align}` : ''}${l.ink ? `;color:var(--${l.ink})` : ''}${l.emInk ? `;--em:var(--${l.emInk})` : ''}">${l.html}</div>`;
  if (l.k === 'box') return `<div${l.shadow ? ' class="sh"' : ''} style="left:${l.box[0]}px;top:${l.box[1]}px;width:${l.box[2]}px;height:${l.box[3]}px;background:var(--${l.fill})"></div>`;
  if (l.k === 'fade') return `<div style="left:${l.box[0]}px;top:${l.box[1]}px;width:${l.box[2]}px;height:${l.box[3]}px;background:linear-gradient(transparent,var(--${l.to}) 92%)"></div>`;
  if (l.k === 'slot') return `<div class="slot" data-slot="${l.label}" style="left:${l.box[0]}px;top:${l.box[1]}px;width:${l.box[2]}px;height:${l.box[3]}px">${l.label}</div>`;
  if (l.k === 'arc') { const q = d => [l.cx + l.r * Math.cos(d * Math.PI / 180), l.cy + l.r * Math.sin(d * Math.PI / 180)].map(n).join(' '); return `<svg style="inset:0" width="${a.w}" height="${a.h}"><path id="arc" d="M${q(l.from)}A${l.r} ${l.r} 0 0 1 ${q(l.from + 130)}" fill="none"/><text class="t-arc" font-family="Georgia" font-size="${l.size}" fill="${T.paper}"><textPath href="#arc">${l.text}</textPath></text></svg>`; }
  if (l.k === 'swatches') { const c = [[0, 334], [334, 446], [446, 558], [558, 668], [668, 780]]; // strip edges in the real attire capture
    return c.map(([p, q], i) => { const x = i * l.box[2] / 5, w = l.box[2] / 5, sx = w / 40; return `<div class="clip" style="left:${n(x)}px;top:${l.box[1]}px;width:${n(w)}px;height:${l.box[3]}px"><img src="../${l.src}" style="left:${n(-(p + 14) * sx)}px;top:${n(-760 * l.box[3] / 40)}px;width:${n(780 * sx)}px;height:${n(1688 * l.box[3] / 40)}px" alt=""></div>`; }).join('\n'); }
};
export const html = a => `<!doctype html><html lang="en"><meta charset="utf-8"><title>${a.id}</title><link rel="stylesheet" href="tokens.css"><body>
<div class="canvas" id="c" style="width:${a.w}px;height:${a.h}px;background:var(--${a.bg})">
<div class="grain"></div>
${a.layers.map(l => layer(l, a)).join('\n')}
</div></body></html>`;
fs.writeFileSync('html/tokens.css', CSS);
const lum = c => { const f = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, cr = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
const br = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined }), rows = [], tiles = [];
for (const a of ASSETS) {
  if (want.length && !want.includes(a.id)) continue;
  if (a.hold || a.video) { rows.push([a.id, a.hold ? 'HOLD' : 'VIDEO', a.hold || 'record.mjs']); continue; }
  fs.writeFileSync(`html/${a.id}.html`, html(a));
  const p = await br.newPage({ viewport: { width: a.w, height: a.h } }); await p.goto(pathToFileURL(path.resolve(`html/${a.id}.html`)).href);
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]).then(() => 1));
  const real = await p.evaluate(async () => { try { await new FontFace('g', 'local("Georgia")').load(); return true; } catch { return false; } });
  const info = await p.evaluate(() => [...document.querySelectorAll('.t,.t-arc')].map(e => { const g = document.createRange(); g.selectNodeContents(e); const runs = []; const w = document.createTreeWalker(e, 4); while (w.nextNode()) { const q = document.createRange(); q.selectNodeContents(w.currentNode); const s = getComputedStyle(w.currentNode.parentElement); for (const r of q.getClientRects()) runs.push({ r: [r.x, r.y, r.width, r.height], c: (e.matches('.t-arc') ? s.fill : s.color).match(/\d+/g).slice(0, 3).map(Number), px: parseFloat(s.fontSize), t: w.currentNode.data.slice(0, 40) }); } const q = e.getBoundingClientRect(); return { cls: e.className.baseVal || e.className, runs, el: [q.x, q.y, q.width, q.height] }; }));
  const buf = await p.screenshot({ path: `masters/${a.id}.png` });
  await p.addStyleTag({ content: '.t,.t-arc{visibility:hidden}' }); const bare = await p.screenshot(); await p.close();
  const out = []; let worst = 99;
  for (const i of info) for (const r of i.runs) { const [x, y, w, h] = r.r; const mono = /mono/.test(i.cls), arc = /arc/.test(i.cls);
    if (!arc && (x < 83 || y < 83 || x + w > a.w - 83 || y + h > a.h - 83)) out.push(`FAIL safe margin: "${r.t}"`);
    if (r.px / 2 < 14) out.push(`${mono ? 'WARN' : 'FAIL'} ${r.px / 2}px effective`);
    const ex = { left: Math.max(0, Math.round(x)), top: Math.max(0, Math.round(y)) }; ex.width = Math.min(a.w - ex.left, Math.max(1, Math.round(w))); ex.height = Math.min(a.h - ex.top, Math.max(1, Math.round(h)));
    const { data, info: d } = await sharp(bare).extract(ex).removeAlpha().resize(24, 12, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
    const L = lum(r.c), all = []; for (let k = 0; k < data.length; k += d.channels) all.push(cr(L, lum([data[k], data[k + 1], data[k + 2]]))); all.sort((q, z) => q - z);
    const c = all[Math.floor(all.length * .1)], need = r.px >= 48 ? 3 : 4.5; worst = Math.min(worst, c);
    if (c < need) out.push(`FAIL contrast ${c.toFixed(2)} (needs ${need}): "${r.t}"`); else if (c < 4.5) out.push(`WARN contrast ${c.toFixed(2)}, large type only: "${r.t}"`); }
  for (const l of a.layers) if (l.k === 'img' && l.f !== A.cord.f) { const [x, y, w, h] = l.box, X = l.cx - l.ax * l.s, Y = l.cy - l.ay * l.s; const g = [X - x, Y - y, x + w - X - l.w * l.s, y + h - Y - l.h * l.s].map(v => Math.round(v)); if (Math.max(...g) > 1 && !(l.rot || (l.box[1] === 420 && l.f === A.habi.f))) out.push(`FAIL image gap ${path.basename(l.f)} L${g[0]} T${g[1]} R${g[2]} B${g[3]}`); }
  const im = (k) => a.layers.find(l => l.f === A[k]?.f); const near = (v, t) => Math.abs(v - t) < .6;
  for (const [k, ...v] of a.lock) { let ok = true, note = v.join(',');
    if (k === 'cordY' || k === 'knotX') { const l = im('habi') || im('cord') || a.layers.find(l => /habi-pull40/.test(l.f || '')); ok = near(k === 'cordY' ? l.cy : l.cx, v[0]); }
    if (k === 'radius') { ok = near(im(v[0]).s * A[v[0]].r, v[1]); } if (k === 'topY') { const s = a.id === 'pair-02' ? 'escolta' : 'amalfi'; ok = near(im(s).cy - im(s).s * A[s].r, v[0]); }
    if (k === 'keepBox' || k === 'bandY') { const src = a.layers.find(l => /habi-(mobile|desktop)-2x/.test(l.f || '')), q = JSON.parse(fs.readFileSync('captures/provenance.json'))[path.basename(src.f, '.png')].textBoxCss.map(z => z * 2 * src.s), X = src.cx - src.ax * src.s, Y = src.cy - src.ay * src.s, B = [X + q[0], Y + q[1], X + q[0] + q[2], Y + q[1] + q[3]]; ok = k === 'bandY' ? B[1] >= v[0] - 1 && B[3] <= v[1] + 1 : B[0] >= v[0] && B[1] >= v[1] - 1 && B[2] <= v[2] && B[3] <= v[3] + 1; }
    if (k === 'numY') ok = a.layers.filter(l => l.k === 'img').every(l => l.cy === v[0]); if (k === 'umbrellaTop') ok = a.layers.filter(l => l.k === 'img').every(l => l.cy === v[0]); if (k === 'dialX') ok = a.layers[0].cx === v[0];
    if (k === 'priceY') ok = a.layers.find(l => l.price).y === v[0]; if (k === 'sameX') ok = a.layers.filter(l => l.k === 'txt').every(l => l.x === v[0]);
    if (k === 'headlineBox') { const r = info.find(i => /headline/.test(i.cls)).runs; const e = info.find(i => /headline/.test(i.cls)).el; ok = r.every(q => q.r[0] >= v[0] && q.r[0] + q.r[2] <= v[2]) && e[1] >= v[1] && e[1] + e[3] <= v[3]; }
    if (k === 'axis') ok = a.layers.filter(l => l.k === 'img').every(l => l.cy === v[0]); if (k === 'strips') ok = a.layers.filter(l => l.k === 'img').length === v[0]; if (k === 'bg') ok = a.bg === v[0];
    if (k === 'cornerRadius') ok = a.layers.some(l => l.r?.includes(v[0] + 'px')); if (k === 'square') ok = a.layers[0].box[2] === v[0] && a.layers[0].box[3] === v[0];
    out.push(`${ok ? 'PASS' : 'FAIL'} lock ${k} ${note}`); }
  if (!real) out.push('INFO type set in bundled Gelasio (approved, Georgia not installed)'); if (a.flag) out.push('FLAG ' + a.flag); if (a.partial) out.push('PARTIAL locked geometry only');
  const fw = 1080, fh = a.h / 2; await sharp(buf).resize(fw, fh, { kernel: 'lanczos3' }).png().toFile(`final/${a.id}.png`);
  const sv = Buffer.from(`<svg width="360" height="${fh / 3}"><rect x="14" y="14" width="332" height="${fh / 3 - 28}" fill="none" stroke="#00e5ff" stroke-width="1"/></svg>`);
  tiles.push({ g: a.group, h: fh / 3, b: await sharp(await sharp(buf).resize(360, Math.round(fh / 3), { kernel: 'lanczos3' }).png().toBuffer()).composite([{ input: sv }]).png().toBuffer() });
  const u = [...new Set(out)]; rows.push([a.id, u.some(q => q.startsWith('FAIL')) ? 'FAIL' : u.some(q => q.startsWith('FLAG')) ? 'FLAG' : a.partial ? 'PARTIAL' : 'PASS', u.join(' | ')]); console.log(rows.at(-1)[1].padEnd(8), a.id, u.filter(q => /^(FAIL|FLAG)/.test(q)).join(' | '));
}
await br.close();
if (!want.length) { const C = 7, G = 16; for (const [name, gs] of [['carousels', ['launch', 'A', 'B', 'C', 'D', 'pairing']], ['posters', ['poster']], ['stories', ['story']]]) { const t = tiles.filter(t => gs.includes(t.g)), c = Math.min(C, t.length), rh = t[0].h + G, H = Math.ceil(t.length / c) * rh + G; await sharp({ create: { width: c * (360 + G) + G, height: Math.round(H), channels: 3, background: '#777' } }).composite(t.map((t, i) => ({ input: t.b, left: G + (i % c) * (360 + G), top: Math.round(G + Math.floor(i / c) * rh) }))).png().toFile(`proof/contact-${name}.png`); }
  fs.writeFileSync('proof/preflight.md', '# Preflight\n\n| Asset | Result | Notes |\n|---|---|---|\n' + rows.map(r => `| ${r[0]} | ${r[1]} | ${r[2].replaceAll(' | ', '; ')} |`).join('\n')); }
fs.writeFileSync('proof/preflight.json', JSON.stringify(rows, null, 1));
process.exitCode = rows.some(r => r[1] === 'FAIL') ? 1 : 0;
