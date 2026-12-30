const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const URLS = { hub: 'https://unfold-gstudioph.netlify.app/', habiA: 'https://habi-loom.vercel.app/', habiB: 'https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3', hamog: 'https://hamog-gstudio.vercel.app/', escolta: 'https://escolta-nocturne-dial.vercel.app/', amalfi: 'https://amalfi-beach-club.vercel.app/?demo=clean', hardin: 'https://hardin-gstudio.vercel.app/', intramuros: 'https://casa-intramuros-gstudio.vercel.app/', piedra: 'https://casa-de-piedra-nine.vercel.app/' };
const launch = () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const HIDE = '#studio,#nl-badge-frame,.mobile-bar,#ba-quote,.sticky-quote,[class*="cookie"],[id*="cookie"],iframe[src*="netlify"],[id*="netlify"],netlify-hud{display:none!important}';
async function open(b, name, dsf = 2, routes, size = [540, 960]) {
  const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: dsf, locale: 'en-US' }), p = await c.newPage();
  await p.addInitScript({ path: path.join(__dirname, 'clock.js') }); if (routes) await routes(p);
  await p.goto(URLS[name], { waitUntil: 'load', timeout: 60000 }); await p.addStyleTag({ content: HIDE });
  await p.evaluate(() => document.fonts.ready.then(() => 1)); return p;
}
const step = (p, ms) => p.evaluate(m => __step(m), ms);
module.exports = { launch, open, step, URLS, fs, path };
