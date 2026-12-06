// Usage: node scripts/capture.mjs <baseUrl> <outDir> [label]
// Captures scroll checkpoints through the homepage at the four test viewports,
// plus console errors. Screenshots are real renders from headless Chromium.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH ?? "playwright");
import fs from "node:fs";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "docs/evidence";
const label = process.argv[4] ?? "pass";
const only = process.env.VP;
fs.mkdirSync(out, { recursive: true });

const viewports = [
  { name: "390x844", width: 390, height: 844, mobile: true },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
].filter((v) => !only || only.split(",").includes(v.name));

const browser = await chromium.launch();
const report = [];
for (const vp of viewports) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: !!vp.mobile,
    hasTouch: !!vp.mobile,
    reducedMotion: process.env.REDUCED ? "reduce" : "no-preference",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  const steps = Number(process.env.STEPS ?? 16);
  const shots = [];
  for (let i = 0; i <= steps; i++) {
    const y = Math.round(((total - vp.height) * i) / steps);
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(900);
    const f = `${out}/${label}-${vp.name}-${String(i).padStart(2, "0")}.png`;
    await page.screenshot({ path: f });
    shots.push(f);
  }
  // Reverse scroll sanity: jump back to top and capture.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${label}-${vp.name}-reverse-top.png` });
  report.push({ viewport: vp.name, scrollHeight: total, overflowX, errors, shots: shots.length });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${out}/${label}-report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
