import { expect, test, type Page } from "@playwright/test";

/** WCAG contrast of every visible text node against the solid colour painted behind it. */
const badContrast = (page: Page) => page.evaluate(() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true })!;
  const rgba = (c: string) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data] as number[]; };
  const lum = (c: number[]) => { const [r, g, b] = c.map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
  const bad: string[] = []; let checked = 0;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement!, text = walk.currentNode.textContent!.trim();
    if (!text || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest("script,style,noscript,.sr-only,button[disabled]")) continue;
    let bg: number[] | null = null;
    for (let n: Element | null = el; n && !bg; n = n.parentElement) {
      const s = getComputedStyle(n);
      const stops = s.backgroundImage.match(/(?:oklch|rgba?|oklab|color)\([^)]*\)/g);
      const c = rgba(s.backgroundColor);
      if (stops) bg = rgba(stops[stops.length - 1]!); else if (c[3] === 255) bg = c;
    }
    const a = lum(rgba(getComputedStyle(el).color)), b = lum(bg ?? [255, 255, 255]);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); checked++;
    const cs = getComputedStyle(el), px = parseFloat(cs.fontSize), large = px >= 24 || (px >= 18.66 && Number(cs.fontWeight) >= 700); // WCAG large text
    if (ratio < (large ? 3 : 4.5)) bad.push(`${ratio.toFixed(2)} ${text.slice(0, 40)}`);
  }
  return { bad, checked };
});
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const [name, path] of [["door", "/"], ["greeting", "/#magbigay"], ["wall", "/kapitbati"], ["kiosk", "/kapitbati/tv"], ["admin", "/admin"], ["missing", "/wala"]] as const) {
  test(`${name}: readable, nothing spills sideways, no script errors`, async ({ page }, info) => {
    const errors: string[] = []; page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1300);
    const { bad, checked } = await badContrast(page);
    expect(checked).toBeGreaterThan(2); expect(bad).toEqual([]); expect(await overflow(page)).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
    await page.screenshot({ path: info.outputPath(`${name}.png`) });
  });
}
test("the contrast check notices unreadable text", async ({ page }) => {
  await page.goto("/#magbigay"); await page.addStyleTag({ content: ".invite p, .invite label { color: var(--ivory) !important }" });
  expect((await badContrast(page)).bad.length).toBeGreaterThan(0);
});
test("all eight worlds play on the kiosk, and every greeting fits", async ({ page }, info) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" }); // final positions, without waiting for entrances
  await page.clock.install(); await page.goto("/kapitbati/tv"); await page.evaluate(() => document.fonts.ready);
  const seen = new Set<string>();
  for (let i = 0; i < 22; i++) {
    await page.waitForTimeout(120);
    const r = await page.locator(".tv .world").evaluate((s) => {
      const st = s.getBoundingClientRect(), bar = document.querySelector(".tv-bar")!, out: string[] = [];
      for (const e of [...s.querySelectorAll(".q, .by, .band b, .clock, .big, .town-text > *"), ...bar.querySelectorAll(":scope > :not(.garland)")].filter((e) => (e as HTMLElement).checkVisibility())) {
        const inBar = bar.contains(e), holder = e.closest(".postcard, .sash"), b = e.getBoundingClientRect(), h = holder?.getBoundingClientRect();
        if (b.left < -1 || b.right > innerWidth + 1 || b.bottom - (inBar ? 0 : parseFloat(getComputedStyle(e).paddingBottom)) > (inBar ? innerHeight : st.bottom - innerHeight * 0.03) + 1 /* 3vh of garland hangs over the stage */ || b.top < -1) out.push(`screen: ${e.textContent}`);
        if (holder && (e.scrollWidth > e.clientWidth + 1 || b.bottom > h!.bottom || (e.matches(".by") && b.top < holder.querySelector(".q")!.getBoundingClientRect().bottom - 1))) out.push(`paper: ${e.textContent}`);
      }
      return { world: (s as HTMLElement).dataset.world!, out };
    });
    if (!seen.has(r.world)) await page.screenshot({ path: info.outputPath(`${r.world}.png`) });
    seen.add(r.world); expect(r.out, r.world).toEqual([]);
    await page.clock.runFor(13_050);
  }
  expect(seen.size).toBe(8);
});
test("nothing covers a face in the group photo", async ({ page }) => {
  await page.goto("/#pagbati"); await page.waitForTimeout(1500);
  // Outer front-row faces, as fractions of the photo.
  const hit = await page.evaluate(() => {
    const p = document.querySelector(".reveal .people")!.getBoundingClientRect(), hits: string[] = [];
    for (const [x, y] of [[0.09, 0.72], [0.925, 0.7], [0.93, 0.43], [0.09, 0.42], [0.55, 0.62], [0.475, 0.65]] as const)
      for (const d of document.querySelectorAll<HTMLElement>(".reveal .spray, .reveal > .garland, .reveal .bough, .reveal h1")) { const b = d.getBoundingClientRect(), X = p.left + x * p.width, Y = p.top + y * p.height; if (X > b.left && X < b.right && Y > b.top && Y < b.bottom) hits.push(`${d.className} ${x},${y}`); }
    return hits;
  });
  expect(hit).toEqual([]);
});
test("opening the door starts the carols, and muting them is remembered", async ({ page }) => {
  await page.addInitScript(() => { const w = window as unknown as { notes: number; state: () => string }; w.notes = 0; const A = AudioContext; let last: AudioContext | undefined; window.AudioContext = class extends A { constructor() { super(); last = this; } createOscillator() { w.notes++; return super.createOscillator(); } }; w.state = () => last?.state ?? "none"; });
  const at = () => page.evaluate(() => { const w = window as unknown as { notes: number; state: () => string }; return [w.state(), w.notes > 100]; });
  await page.goto("/"); expect(await at()).toEqual(["none", false]); // silent until pressed
  await page.getByRole("button", { name: "Buksan ang Pinto" }).click(); await expect(page.locator(".gate")).toHaveCount(0);
  expect(await at()).toEqual(["running", true]);
  await page.getByRole("button", { name: "Patayin ang tugtog" }).click(); await expect.poll(at).toEqual(["closed", true]);
  await page.evaluate(() => sessionStorage.clear()); await page.goto("/");
  await page.getByRole("button", { name: "Buksan ang Pinto" }).click(); await expect(page.locator(".gate")).toHaveCount(0);
  expect(await at()).toEqual(["none", false]);
});
test("reduced motion opens the door at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/");
  await page.getByRole("button", { name: "Buksan ang Pinto" }).click();
  await expect(page.locator(".gate")).toBeHidden({ timeout: 500 });
});
test("without view transitions the door still opens", async ({ page }) => {
  await page.addInitScript(() => { delete (Document.prototype as { startViewTransition?: unknown }).startViewTransition; });
  await page.goto("/"); await page.getByRole("button", { name: "Buksan ang Pinto" }).click(); await expect(page.locator(".gate")).toBeHidden();
});
test("data saver and low-memory phones get at most three scenes and no motion library", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "deviceMemory", { value: 2 }));
  await page.goto("/kapitbati"); await page.waitForTimeout(900);
  expect(await page.locator(".chapter:visible").count()).toBeLessThanOrEqual(3);
  expect(await page.evaluate(() => "gsap" in window || document.querySelectorAll("[style*=clip-path]").length > 0)).toBe(false);
});
test("a made-up link says so", async ({ page }) => {
  expect((await page.goto("/p/" + "0".repeat(32)))!.status()).toBe(404); await expect(page.getByText("Walang tao rito.")).toBeVisible();
});
test.describe("no JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the letter is still readable", async ({ page }) => { await page.goto("/"); await expect(page.locator(".gate")).toBeHidden(); await expect(page.locator("#message")).toBeVisible(); });
});
