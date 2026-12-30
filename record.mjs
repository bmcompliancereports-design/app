// node record.mjs [--mirror]   ->  final/launch-02.mp4   1080x1350, 60 fps, 900 frames, real Habí page, silent
import { chromium } from 'playwright'; import fs from 'fs'; import http from 'http'; import path from 'path'; import { spawn } from 'child_process'; import { URLS } from './shots.mjs';
const mirror = process.argv.includes('--mirror'), N = 900, V = { width: 336, height: 420 }, DPR = 1080 / 336; // exactly 1080x1350; the page's smallest 15 css px label becomes 48.2 px
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join('mirror', path.normalize(p)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
if (mirror) await new Promise(k => srv.listen(0, '127.0.0.1', k));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars'] });
const c = await b.newContext({ viewport: V, deviceScaleFactor: DPR, isMobile: true, hasTouch: true, timezoneId: 'Asia/Manila' });
await c.route('**/*', r => r.request().method() !== 'GET' || (mirror && !/127\.0\.0\.1|^data:|^blob:/.test(r.request().url())) ? r.abort() : r.continue());
await c.addInitScript(fs.readFileSync(new URL('./lib-clock.js', import.meta.url), 'utf8'));
const p = await c.newPage(); await p.goto(mirror ? `http://127.0.0.1:${srv.address().port}/habi/${new URL(URLS.habi).search}` : URLS.habi, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready.then(() => 1)); await p.waitForTimeout(3000); await p.addStyleTag({ content: '#studio{display:none!important}' }); await p.evaluate(() => __freeze());
fs.mkdirSync('final', { recursive: true });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=1080:1350:flags=lanczos', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'final/launch-02.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
const e = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, o = await p.evaluate(() => { const r = document.querySelector('#open').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); const small = {};
for (let i = 0; i < N; i++) {
  if (i === 45) { await p.mouse.move(...o); await p.mouse.down(); }
  if (i > 45 && i <= 105) await p.mouse.move(o[0], o[1] + 89 * e((i - 45) / 60)); // 40 % pull, held to frame 125
  if (i === 125) await p.mouse.up();                                              // past 30 %, so the page unties itself
  if (i >= 285 && i <= 500) await p.evaluate(f => { const r = document.querySelector('#run'); scrollTo({ top: r.offsetTop + (r.offsetHeight - innerHeight) * f, behavior: 'instant' }); }, .30 * e((i - 285) / 215));
  const cut = (q, o) => p.evaluate(([q, o]) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo({ top: document.querySelector(q).getBoundingClientRect().top + scrollY - o, behavior: 'instant' }); }, [q, o]);
  if (i === 570) await cut('.facts', 60);          // hard cut: where and when
  if (i === 715) await cut('#going', 120);         // hard cut: reply
  if (i === 790) await p.evaluate(() => document.querySelector('input[name=going][value="1"]').click()); // Cora says yes; never sent
  await p.evaluate(() => __tick(1000 / 60, true));
  if (i % 60 === 0) for (const [t, z] of await p.evaluate(d => { const o = [], w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement, s = getComputedStyle(e), t = w.currentNode.data.trim(); if (!t || s.visibility === 'hidden') continue; const g = document.createRange(); g.selectNodeContents(w.currentNode); const r = g.getBoundingClientRect(); if (!r.width || r.top < 42 || r.bottom > 378 || r.right < 0 || r.left > 336 || !e.checkVisibility({ opacityProperty: true })) continue; o.push([t.slice(0, 40), parseFloat(s.fontSize) * d]); } return o; }, DPR)) if (z < 48) small[t] = z;
  const s = await p.screenshot({ type: 'jpeg', quality: 95 }); if (!ff.stdin.write(s)) await new Promise(k => ff.stdin.once('drain', k));
}
ff.stdin.end(); await new Promise(k => ff.on('close', k)); await b.close(); srv.close();
fs.writeFileSync('proof/launch-02-small-text.json', JSON.stringify(small, null, 1)); console.log('under 48 px in the safe square:', small);
