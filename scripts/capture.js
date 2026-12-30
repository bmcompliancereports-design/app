// One script, one browser, parallel pages. Existing files are skipped, so a finished capture never reopens a browser.
const { launch, open, step, fs, path } = require('./lib');
const CAP = path.join(__dirname, '../assets/cap'); fs.mkdirSync(CAP, { recursive: true });
const f = (...a) => path.join(CAP, ...a), has = p => fs.existsSync(p), pad = i => String(i).padStart(3, '0');
const full = (d, n) => has(f(d)) && fs.readdirSync(f(d)).length === n;
const jpg = (p, file, o = {}) => p.screenshot({ path: file, type: 'jpeg', quality: 94, ...o });
let B; const jobs = [];
const job = (name, need, fn) => need && jobs.push([name, fn]);

/* A. The seven cover photographs, exactly as published */
const COVERS = ['habi-whole-s', 'hamog-s', 'escolta-s', 'amalfi-s', 'hardin-s', 'intramuros-s', 'piedra-whole-s'];
job('covers', !COVERS.every((c) => has(f('v2', c + '.webp'))), async () => { fs.mkdirSync(f('v2'), { recursive: true });
  await Promise.all(COVERS.map(async (c) => { const r = await (await B.newContext()).request.get(`https://unfold-gstudioph.netlify.app/assets/${c}.webp`); if (!r.ok()) throw new Error(c + ' ' + r.status()); fs.writeFileSync(f('v2', c + '.webp'), await r.body()); })); });

/* B. The whole live cover on one 3:4 card */
job('habi-card', !has(f('v2', 'habi-card.png')), async () => {
  const p = await open(B, 'habiB', 4, null, [540, 720]); await p.addStyleTag({ content: '.lang{visibility:hidden!important}' }); await p.waitForTimeout(1500); await p.evaluate(() => __freeze());
  const got = await p.evaluate(() => [document.querySelector('#gname').innerText, document.querySelector('#gseats').innerText]); if (got.join() !== 'Ninang Cora,3 seats') throw new Error('ASSERT card reads ' + got); console.log('ASSERT OK card', got.join(' / '));
  await p.screenshot({ path: f('v2', 'habi-card.png') });
});

/* C. The cord, 150 frames for f1439-1588. A 1500px tall page keeps the woven HABI out of the macro. The page unties past a pull of .3; the hand travels to 90% of that. */
const ROPE = 5, CORD = 150; job('cord', !full('v2/cord', CORD), async () => {
  const p = await open(B, 'habiB', ROPE, (p) => p.route('**/app.js', async (r) => { const q = await r.fetch(), t = await q.text(), u = t.replace('dp = Math.min(devicePixelRatio || 1, 2);', `dp = Math.min(devicePixelRatio || 1, ${ROPE});`); if (u === t) throw new Error('rope resolution hook'); await r.fulfill({ response: q, body: u }); }), [540, 1500]);
  await p.addStyleTag({ content: '.who,.how,#bar{visibility:hidden!important}' }); await p.waitForTimeout(1500); await p.evaluate(() => __freeze()); fs.mkdirSync(f('v2/cord'), { recursive: true });
  const clip = { x: 98, y: 528, width: 344, height: 612 }, ev = (t, d) => p.evaluate(([t, d]) => document.querySelector('#open').dispatchEvent(new PointerEvent(t, { clientX: 270, clientY: 750 + d, bubbles: true, pointerId: 1 })), [t, d]);
  const D = 60, P0 = (D / 200) * 0.9, DUR = 850 + (260 - 850) * P0, P1 = 0.85; // the loose ends start to fade at .857
  const at = (n) => { const e = ((P1 - P0) / (1 - P0)) * (n >= 23 ? 1 : 1 - Math.pow(1 - n / 23, 1.35)); let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; m * m * (3 - 2 * m) < e ? (a = m) : (b = m); } return a * DUR; };
  await ev('pointerdown', 0); let t = 0;
  for (let i = 0; i < CORD; i++) {
    if (i <= 120) { const u = i / 120; await ev('pointermove', D * (0.55 * u + 0.45 * u * u * (3 - 2 * u))); await step(p, 16.667); }
    else { if (i === 121) await p.evaluate(() => document.querySelector('#open').click()); const g = at(i - 120); await step(p, g - t); t = g; }
    await jpg(p, f('v2/cord', pad(i) + '.jpg'), { clip });
  }
});

/* D. The loom, 121 frames for f1589-1709: TALA whole by f1645, ELIAS whole by f1680. 640px wide so the beam is never cut. */
const LOOM = 121, KEY = [[0, 4], [4, 6], [22, 58], [39, 108], [60, 122], [74, 246], [87, 301], [120, 322]];
const row = (i) => { for (let k = 1; k < KEY.length; k++) if (i <= KEY[k][0]) { const [a, b] = [KEY[k - 1], KEY[k]]; return a[1] + ((b[1] - a[1]) * (i - a[0])) / (b[0] - a[0]); } return 324; };
const smooth = (i) => { let s = 0, w = 0; for (let d = -4; d <= 4; d++) { const g = 5 - Math.abs(d); s += g * row(Math.max(0, Math.min(120, i + d))); w += g; } return s / w; };
job('loom', !full('v2/loom', LOOM), async () => {
  const p = await open(B, 'habiB', 2, null, [640, 960]); await p.addStyleTag({ content: '#bar,.say,.tip,.list,.read,.nav{visibility:hidden!important}' }); await p.waitForTimeout(1500); await p.evaluate(() => __freeze()); fs.mkdirSync(f('v2/loom'), { recursive: true });
  await p.evaluate(() => { document.querySelector('#open').click(); for (let i = 0; i < 220; i++) __step(16.667); });
  for (let i = 0; i < LOOM; i++) {
    const P = smooth(Math.min(120, i + 5)); await p.evaluate((P) => { const r = document.querySelector('#run'); scrollTo(0, ((P - 4) / (353 - 4) / 1.02) * (r.offsetHeight - innerHeight)); }, P); await step(p, 16.667);
    await jpg(p, f('v2/loom', pad(i) + '.jpg'));
  }
});

(async () => {
  if (!jobs.length) return console.log('everything cached, browser not opened'); B = await launch(); let bad = 0; const pr = ['cord', 'loom']; jobs.sort((a, b) => pr.includes(b[0]) - pr.includes(a[0]));
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const [n, fn] = jobs.shift(), t = Date.now(); try { await fn(); console.log('done', n, ((Date.now() - t) / 1000).toFixed(0) + 's'); } catch (e) { bad++; console.log('FAIL', n, e.message.slice(0, 300)); } } }));
  await B.close(); process.exit(bad ? 1 : 0);
})();
