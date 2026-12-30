import { bundle } from '@remotion/bundler'; import { selectComposition, renderStill, openBrowser } from '@remotion/renderer'; import path from 'path';
const fr = process.argv.slice(2).map(Number), o = { browserExecutable: process.env.CHROME_BIN };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('assets') }), b = await openBrowser('chrome', o), c = await selectComposition({ serveUrl, id: 'OneThread', puppeteerInstance: b, ...o });
for (const f of fr) await renderStill({ composition: c, serveUrl, frame: f, output: `out/stills/${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 92, puppeteerInstance: b, onBrowserLog: (l) => l.type === 'error' && console.log(l.text) }); await b.close({ silent: true }); process.exit(0);
