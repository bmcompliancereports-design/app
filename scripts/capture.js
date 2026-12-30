// One script, one browser, parallel pages. Existing files are skipped, so a finished capture never reopens a browser.
const { launch, open, step, fs, path } = require('./lib');
const CAP = path.join(__dirname, '../assets/cap'); fs.mkdirSync(CAP, { recursive: true });
const f = (...a) => path.join(CAP, ...a), has = p => fs.existsSync(p), pad = i => String(i).padStart(3, '0');
const full = (d, n) => has(f(d)) && fs.readdirSync(f(d)).length === n;
const jpg = (p, file, o = {}) => p.screenshot({ path: file, type: 'jpeg', quality: 94, ...o });
const shimmed = async (n, d, wait = 1800, r) => { const p = await open(B, n, d, r); await p.waitForTimeout(wait); await p.evaluate(() => __freeze()); return p; };
let B; const jobs = [];
const job = (name, need, fn) => need && jobs.push([name, fn]);

/* Openings: [selector, first ms, span ms, frames in the film]. Two extra frames feed the cut blends. */
const OPEN = { hamog: ['#buksan', 350, 620, 27], escolta: ['#knob', 380, 430, 25], amalfi: ['#seal', 40, 235, 23], hardin: ['#openQuiet', 720, 500, 22], intramuros: ['#openBtn', 1600, 1250, 20], piedra: ['#seal', 480, 440, 19], habiB: ['#open', 1400, 560, 28] };
for (const [n, [sel, t0, span, len]] of Object.entries(OPEN)) { const d = n === 'habiB' ? 'habi' : n, N = len + 12; job(d, !full('open-' + d, N), async () => {
  const p = await shimmed(n, 2, 3000); fs.mkdirSync(f('open-' + d), { recursive: true });
  await p.evaluate(q => document.querySelector(q).click(), sel); let t = 0; while (t < t0) { const s = Math.min(16.667, t0 - t); await step(p, s); t += s; }
  for (let i = 0; i < N; i++) { await jpg(p, f('open-' + d, pad(i) + '.jpg')); const ms = span / len, k = Math.ceil(ms / 17); for (let j = 0; j < k; j++) await step(p, ms / k); }
}); }

/* Hub: page without covers, then each real cover on its own */
job('hub', !has(f('hub.json')), async () => {
  const p = await open(B, 'hub', 4); await p.waitForTimeout(2500); await p.evaluate(() => scrollTo({ top: 178, behavior: 'instant' })); await p.waitForTimeout(1800); await p.evaluate(() => __freeze()); await p.waitForTimeout(300);
  const st = c => p.evaluate(c => { let e = document.querySelector('#x-cap') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'x-cap' })); e.textContent = c; }, c);
  await st('.floating-cover{visibility:hidden!important}.floating-cover *{visibility:hidden!important}'); await jpg(p, f('hub-page.jpg'));
  const r = await p.evaluate(() => [...document.querySelectorAll('.floating-cover')].map(e => { const b = e.getBoundingClientRect(); return { id: e.className.split('float-')[1].trim(), x: b.x, y: b.y, w: b.width, h: b.height }; })), P = 26;
  for (const c of r) { await st(`html,body,body *{background-color:transparent!important;background-image:none!important}body *{visibility:hidden!important}body .float-${c.id},body .float-${c.id} *{visibility:visible!important}` + `body .float-${c.id} .tray,body .float-${c.id} .tray *,body .float-${c.id} .leaf-back{visibility:hidden!important}`);
    c.clip = { x: Math.max(0, c.x - P), y: c.y - P, width: Math.min(540, c.x + c.w + P) - Math.max(0, c.x - P), height: c.h + 2 * P }; await p.screenshot({ path: f(`cover-${c.id}.png`), clip: c.clip, omitBackground: true }); }
  fs.writeFileSync(f('hub.json'), JSON.stringify(r));
});

/* The two real states, their macros, and the measured positions */
for (const n of ['habiA', 'habiB']) job(n, !has(f(n + '.jpg')), async () => {
  const p = await shimmed(n, 4), got = await p.evaluate(() => [document.querySelector('#gname').innerText, document.querySelector('#gseats').innerText]);
  const want = n === 'habiB' ? ['Ninang Cora', '3 seats'] : ['Our guest', '2 seats']; if (got.join() !== want.join()) throw new Error('ASSERT ' + n + ' reads ' + got); console.log('ASSERT OK', n, got.join(' / ')); await jpg(p, f(n + '.jpg'));
});
job('reply', !has(f('reply.jpg')), async () => {
  const p = await shimmed('habiB', 4); await p.evaluate(() => { document.querySelector('#open').click(); for (let i = 0; i < 200; i++) __step(16.7); document.querySelector('#only').scrollIntoView({ block: 'center' }); for (let i = 0; i < 60; i++) __step(16.7); });
  const s = await p.evaluate(() => document.querySelector('#seats').textContent + ' / ' + document.querySelector('#cap').textContent); if (!s.startsWith('3 ')) throw new Error('reply shows ' + s); console.log('ASSERT OK reply', s); await jpg(p, f('reply.jpg'));
});

/* The cord: 121 frames of slow pull (f1439-1559), then the knot lets go (f1560-1588). The rope is painted at 4x so the macro is sharp; the drawing is untouched. */
const CORD = 150; job('cord', !full('cord', CORD), async () => {
  const p = await shimmed('habiB', 4, 1800, p => p.route('**/app.js', async r => { const q = await r.fetch(), t = await q.text(), u = t.replace('dp = Math.min(devicePixelRatio || 1, 2);', 'dp = Math.min(devicePixelRatio || 1, 4);'); if (u === t) throw new Error('rope resolution hook'); await r.fulfill({ response: q, body: u }); }));
  fs.mkdirSync(f('cord'), { recursive: true }); const clip = { x: 102, y: 180, width: 336, height: 600 };
  const ev = (t, d) => p.evaluate(([t, d]) => document.querySelector('#open').dispatchEvent(new PointerEvent(t, { clientX: 270, clientY: 480 + d, bubbles: true, pointerId: 1 })), [t, d]);
  await ev('pointerdown', 0); await ev('pointermove', 42);
  for (let i = 0; i < CORD; i++) {
    if (i <= 120) { const u = i / 120; await ev('pointermove', 42 + 22 * u * u * (3 - 2 * u)); await step(p, 16.667); }
    else { if (i === 121) await p.evaluate(() => document.querySelector('#open').click()); await step(p, 13); await step(p, 13); }
    await jpg(p, f('cord', pad(i) + '.jpg'), { clip });
  }
});

/* The loom, f1589-1709: the panels part, TALA, ELIAS, ease into the schedule */
const LOOM = 121, KEY = [[0, 4], [28, 4], [38, 58], [58, 107], [74, 250], [99, 299], [120, 322]];
const row = i => { for (let k = 1; k < KEY.length; k++) if (i <= KEY[k][0]) { const [a, b] = [KEY[k - 1], KEY[k]]; return a[1] + (b[1] - a[1]) * (i - a[0]) / (b[0] - a[0]); } return 322; };
const smooth = i => { let s = 0, w = 0; for (let d = -5; d <= 5; d++) { const g = 6 - Math.abs(d); s += g * row(Math.max(0, Math.min(120, i + d))); w += g; } return s / w; };
job('loom', !full('loom', LOOM), async () => {
  const p = await shimmed('habiB', 2); fs.mkdirSync(f('loom'), { recursive: true }); await p.evaluate(() => { document.querySelector('#open').click(); for (let i = 0; i < 53; i++) __step(16.667); });
  for (let i = 0; i < LOOM; i++) {
    if (i < 28) for (let j = 0; j < 3; j++) await step(p, 25);
    else { const P = smooth(Math.min(120, i + 5)); await p.evaluate(P => { const r = document.querySelector('#run'); scrollTo(0, (P - 4) / (353 - 4) / 1.02 * (r.offsetHeight - innerHeight)); }, P); await step(p, 16.667); }
    await jpg(p, f('loom', pad(i) + '.jpg'));
  }
});

(async () => {
  if (!jobs.length) return console.log('everything cached, browser not opened'); B = await launch(); let bad = 0; const pr = ['cord', 'loom']; jobs.sort((a, b) => pr.includes(b[0]) - pr.includes(a[0]));
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const [n, fn] = jobs.shift(), t = Date.now(); try { await fn(); console.log('done', n, ((Date.now() - t) / 1000).toFixed(0) + 's'); } catch (e) { bad++; console.log('FAIL', n, e.message.slice(0, 300)); } } }));
  await B.close(); process.exit(bad ? 1 : 0);
})();
