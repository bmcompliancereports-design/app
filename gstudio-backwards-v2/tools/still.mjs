// node tools/still.mjs BUNDLE OUT_DIR frame frame …  → inspection stills
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
const [,, serveUrl, out, ...fr] = process.argv; const browserExecutable = '/opt/pw-browsers/chromium', chromiumOptions = {gl: 'swangle'};
const b = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const composition = await selectComposition({serveUrl, id: 'Backwards32', puppeteerInstance: b, browserExecutable});
const q = [...fr]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const f = +q.shift(); await renderStill({serveUrl, composition, frame: f, imageFormat: 'png', output: `${out}/f${String(f).padStart(4, '0')}.png`, puppeteerInstance: b, browserExecutable, chromiumOptions}); } }));
await b.close({silent: true}); process.exit(0);
