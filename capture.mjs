// node capture.mjs [shot ...]   live suites (default)   |   --mirror  use ./mirror copies instead of the live links
import { chromium } from 'playwright'; import fs from 'fs'; import http from 'http'; import path from 'path';
import { SHOTS, URLS } from './shots.mjs';
const args = process.argv.slice(2), mirror = args.includes('--mirror'), want = args.filter(a => !a.startsWith('--'));
const CLOCK = fs.readFileSync(new URL('./lib-clock.js', import.meta.url), 'utf8');
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', mp3: 'audio/mpeg', json: 'application/json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join('mirror', path.normalize(p)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
if (mirror) await new Promise(k => srv.listen(0, '127.0.0.1', k));
fs.mkdirSync('captures', { recursive: true });
const pf = 'captures/provenance.json', prov = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars'] });
let bad = 0;
for (const [name, s] of Object.entries(SHOTS)) {
  if (want.length && !want.includes(name)) continue;
  const mob = s.view.w < 600, c = await b.newContext({ viewport: { width: s.view.w, height: s.view.h }, deviceScaleFactor: s.view.dpr, isMobile: mob, hasTouch: mob, timezoneId: 'Asia/Manila' });
  const missing = [], errs = [];
  await c.route('**/*', r => { const u = r.request().url(); if (r.request().method() !== 'GET') return r.abort(); // never submits a reply
    if (mirror && u.includes('fonts.googleapis.com/css')) return r.fulfill({ status: 200, contentType: 'text/css', path: 'mirror/_x/fonts.css' });
    if (mirror && u.includes('photo-1612698093158')) return r.fulfill({ status: 200, contentType: 'image/jpeg', path: 'mirror/_x/amalfi-hero.jpg' });
    if (mirror && !/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u)) { missing.push(u.slice(0, 110)); return r.abort(); } r.continue(); });
  await c.addInitScript(CLOCK);
  const p = await c.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
  const live = s.query ? new URL(s.query, URLS[s.suite]).href : URLS[s.suite], url = mirror ? `http://127.0.0.1:${srv.address().port}/${s.suite}/` + (new URL(live).search) : live;
  try {
    await p.goto(url, { waitUntil: 'load', timeout: 60000 });
    await p.evaluate(() => document.fonts.ready.then(() => 1)); await p.waitForTimeout(3000);
    const gl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    const mid = async q => { const r = await p.evaluate(q => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, q); if (!r) throw Error('selector missing: ' + q); return r; };
    let at = [0, 0]; const tick = async n => { for (let i = 0; i < n; i++) await p.evaluate(() => window.__tick(1000 / 60, true)); };
    for (const [k, a, z] of s.steps) {
      if (k === 'click') await p.click(a);
      if (k === 'close') { const e = p.locator(a); if (await e.isVisible().catch(() => false)) { await e.click(); await p.waitForTimeout(700); } }
      if (k === 'frac') { await p.evaluate(([q, f]) => { const e = document.querySelector(q); scrollTo({ top: e.offsetTop + (e.offsetHeight - innerHeight) * f, behavior: 'instant' }); }, [a, z]); await p.waitForTimeout(3500); }
      if (k === 'js') await p.evaluate(a);
      if (k === 'wait') await p.waitForTimeout(a);
      if (k === 'jump') { await p.evaluate(([q, o]) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo({ top: document.querySelector(q).getBoundingClientRect().top + scrollY - o, behavior: 'instant' }); }, [a, z]); await p.waitForTimeout(2500); }
      if (k === 'freeze') await p.evaluate(() => window.__freeze());
      if (k === 'tick') await tick(a);
      if (k === 'down') { at = await mid(a); await p.mouse.move(...at); await p.mouse.down(); }
      if (k === 'tap') { at = await mid(a); await p.mouse.move(...at); await p.mouse.down(); await tick(3); await p.mouse.up(); }
      if (k === 'moveBy') { at = [at[0] + a, at[1] + z]; await p.mouse.move(...at); }
      if (k === 'path') { const P = a.map(([x, y]) => [x * s.view.w, y * s.view.h]); await p.mouse.move(...P[0]); await p.mouse.down(); for (let i = 1; i <= z; i++) { const t = i / z * (P.length - 1), j = Math.min(Math.floor(t), P.length - 2), f = t - j; await p.mouse.move(P[j][0] + (P[j + 1][0] - P[j][0]) * f, P[j][1] + (P[j + 1][1] - P[j][1]) * f); await tick(1); } }
      if (k === 'up') await p.mouse.up();
    }
    const box = s.measure && await p.evaluate(q => { let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const e of document.querySelector(q).children) { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); } return [x0, y0, x1 - x0, y1 - y0]; }, s.measure);
    await p.screenshot({ path: `captures/${name}.png`, scale: 'device' });
    const broken = await p.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth && i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0 && i.offsetWidth).map(i => i.src.slice(0, 100)));
    prov[name] = { url: mirror ? `mirror of ${live}` : live, viewport: `${s.view.w}x${s.view.h}@${s.view.dpr}`, state: s.state, webgl2: gl, textBoxCss: box || undefined, pageErrors: errs, brokenImagesInView: broken, externalNotLoaded: [...new Set(missing)] };
    if (!gl || broken.length) bad++; console.log(gl && !broken.length ? 'ok  ' : 'FAIL', name, box ? 'textbox ' + box.map(v => v.toFixed(1)) : '', broken.length ? 'broken ' + broken : '');
  } catch (e) { bad++; console.log('FAIL', name, String(e).slice(0, 200)); }
  await c.close(); fs.writeFileSync(pf, JSON.stringify(prov, null, 1));
}
await b.close(); srv.close(); process.exitCode = bad ? 1 : 0;
