// node render.mjs out.mp4 [workers]   |   node render.mjs sheet.jpg --stills t1,t2,...
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [, , out, a2 = '4', a3] = process.argv;
const url = pathToFileURL(path.resolve('index.html')).href + '?render';
const run = a => new Promise((r, j) => { const p = spawn('ffmpeg', a, { stdio: 'inherit' }); p.on('close', c => c ? j(new Error('ffmpeg ' + c)) : r()); });
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
async function open() {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await pg.goto(url); await pg.waitForFunction(() => window.seek && window.VIDEO);
  const bad = await pg.evaluate(async () => { await Promise.all([...document.fonts].map(f => f.load().catch(() => {}))); await document.fonts.ready; return [...document.fonts].filter(f => f.status !== 'loaded').map(f => f.family); });
  if (bad.length) console.warn('FONTS NOT LOADED:', [...new Set(bad)]);
  return pg;
}
const shot = async (pg, t) => { await pg.evaluate(async t => { window.seek(t); await window.ready(); }, t); return pg.screenshot({ type: 'jpeg', quality: 92 }); };
if (a2 === '--stills') {
  const pg = await open(); const ts = a3.split(',').map(Number); const d = out + '.d'; mkdirSync(d, { recursive: true });
  for (let i = 0; i < ts.length; i++) writeFileSync(`${d}/${String(i).padStart(3, '0')}.jpg`, await shot(pg, ts[i]));
  await browser.close(); const cols = Math.min(6, ts.length), rows = Math.ceil(ts.length / cols);
  await run(['-v', 'error', '-y', '-framerate', '1', '-i', `${d}/%03d.jpg`, '-vf', `scale=360:-1,tile=${cols}x${rows}:padding=6:color=gray`, '-frames:v', '1', out]);
  rmSync(d, { recursive: true }); console.log('stills', out); process.exit(0);
}
const fps = 30, V = { duration: 101.2 }, N = Math.round(V.duration * fps), W = +a2, per = Math.ceil(N / W), segs = []; let done = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: W }, async (_, w) => {
  const a = w * per, b = Math.min(N, a + per); if (a >= b) return; const sg = out.replace(/\.mp4$/, `_s${w}.mp4`); segs[w] = sg;
  const pg = await open();
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium', '-r', '30', sg], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise(r => ff.on('close', r));
  for (let f = a; f < b; f++) { const buf = await shot(pg, f / fps); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 150 === 0) console.log(`${done}/${N} ${((Date.now() - t0) / 1000) | 0}s`); }
  ff.stdin.end(); await closed; await pg.close();
}));
const list = out + '.txt'; writeFileSync(list, segs.filter(Boolean).map(s => `file '${path.resolve(s)}'`).join('\n'));
await run(['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
segs.filter(Boolean).forEach(s => rmSync(s)); rmSync(list); await browser.close(); console.log('video', out, ((Date.now() - t0) / 1000 | 0) + 's');
