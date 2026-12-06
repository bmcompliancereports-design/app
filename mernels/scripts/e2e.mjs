// Functional end-to-end test against a running server.
// Usage: node scripts/e2e.mjs <baseUrl> <outDir>
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH ?? "playwright");

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "docs/evidence/e2e";
fs.mkdirSync(out, { recursive: true });
const results = [];
const visible = (loc) => loc.first().waitFor({ state: "visible", timeout: 8000 }).then(() => true, () => false);
const check = (name, cond, detail = "") => {
  results.push({ name, pass: !!cond, detail });
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const api = async (path, body) => {
  const r = await fetch(base + path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {});
  return { status: r.status, json: await r.json() };
};

const browser = await chromium.launch();

/* ---------- API-level validation ---------- */
{
  const empty = await api("/api/quote", { lines: [] });
  check("Quote rejects empty cart", empty.status === 422 && !empty.json.ok, empty.json.reason);
  const bad = await api("/api/quote", { lines: [{ productId: "chocolate-heart", variantId: 9999, qty: 1 }] });
  check("Quote rejects unknown variant", bad.status === 422);
  const ok = await api("/api/quote", { lines: [{ productId: "chocolate-heart", variantId: 1, qty: 2, greeting: "Hi <b>x</b>" }] });
  check(
    "Quote prices on server (2 × 650 + 2 × 50 greeting = 1400)",
    ok.json.ok && ok.json.quote.totalCents === 140000 && ok.json.quote.lines[0].greeting === "Hi bx/b",
    JSON.stringify(ok.json.quote?.totalCents),
  );
  const past = await api("/api/availability?branch=los-banos&date=2000-01-01");
  check("Availability rejects past dates", past.json.ok === false, past.json.reason);
  const badOrder = await api("/api/orders", { lines: [{ productId: "chocolate-heart", variantId: 1, qty: 1 }], branchId: "los-banos", date: past.json.window.min, slot: "10:00", name: "A", phone: "x" });
  check("Order rejects invalid name", badOrder.status === 422 && badOrder.json.field === "name");
}

/* ---------- Customer flow in the browser ---------- */
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && !/status of 422/.test(m.text()) && errors.push(m.text())); // 422 = intended validation responses

await page.goto(base + "/shop", { waitUntil: "networkidle" });
check("Shop lists products", (await page.locator("main li").count()) >= 3);
await page.fill('input[name="q"]', "zzzz-no-match");
await page.click('button:has-text("Apply")');
await page.waitForURL(/q=zzzz/);
check("Shop search shows empty state", await page.locator("text=No cakes match those filters.").isVisible());
await page.goto(base + "/shop?occasion=graduation", { waitUntil: "networkidle" });
const gradCount = await page.locator("main ul > li").count();
check("Occasion filter narrows results", gradCount === 1, `${gradCount} result(s) for graduation`);

await page.goto(base + "/shop/chocolate-heart", { waitUntil: "networkidle" });
await page.click("text=Large (demo size)");
await page.fill('input[placeholder^="Happy"]', "Happy Birthday, Lola");
await page.selectOption("select", "2");
const total = (await page.locator('dd[aria-live], [aria-live="polite"] dd').first().textContent())?.trim();
check("Configurator total = 2 × 950 + 2 × 50", total?.replace(/\s/g, "") === "₱2,000", total);
check("Greeting preview is labelled illustrative", await page.locator("text=Illustrative preview").isVisible());
await page.click('button:has-text("Add to cart")');
check("Add to cart confirms", await page.locator('[role="status"]:has-text("added to your cart")').isVisible());
await page.screenshot({ path: `${out}/01-product-configured.png` });

await page.goto(base + "/cart", { waitUntil: "networkidle" });
await page.waitForSelector("text=Total at pickup (demo)");
const cartTotal = await page.locator("dl >> text=Total at pickup (demo)").locator("..").locator("dd").textContent();
check("Cart total re-priced by server", cartTotal?.replace(/\s/g, "") === "₱2,000", cartTotal);
const slotBtn = page.locator('label:has(input[name="slot"]:not([disabled]))').first();
await slotBtn.waitFor();
await slotBtn.click();
await page.fill('input[autocomplete="name"]', "Test Customer");
await page.fill('input[type="tel"]', "0917 000 0000");
await page.screenshot({ path: `${out}/02-cart-checkout.png`, fullPage: true });
await page.click('button:has-text("Place demo order")');
await page.waitForURL(/\/track\?ref=DEMO-/, { timeout: 15000 });
const ref = new URL(page.url()).searchParams.get("ref");
check("Order saved with DEMO reference", /^DEMO-[A-Z0-9]{6}$/.test(ref ?? ""), ref);
check("Confirmation states demonstration", await page.locator("text=was not charged").isVisible());
await page.screenshot({ path: `${out}/03-order-confirmation.png`, fullPage: true });
await page.goto(base + "/cart", { waitUntil: "networkidle" });
check("Cart cleared after order", await page.locator("text=Your cart is empty.").isVisible());

/* ---------- Capacity enforcement ---------- */
{
  const w = (await api("/api/availability?branch=lipa&date=2000-01-01")).json.window;
  const date = w.max;
  const a = await api(`/api/availability?branch=lipa&date=${date}`);
  const cap = a.json.slots[0].capacity;
  const mk = (qty) => api("/api/orders", { lines: [{ productId: "chocolate-round", variantId: 3, qty }], branchId: "lipa", date, slot: "10:00", name: "Cap Test", phone: "09170000000" });
  const first = await mk(cap);
  const second = await mk(1);
  const after = await api(`/api/availability?branch=lipa&date=${date}`);
  check("Capacity: fills window to its limit", first.status === 201, `capacity ${cap}`);
  check("Capacity: next order in full window rejected", second.status === 422 && second.json.field === "slot", second.json.reason);
  check("Availability reports the window as full", after.json.slots.find((s) => s.slot === "10:00").remaining === 0);
}

/* ---------- Tracking ---------- */
await page.goto(base + "/track?ref=DEMO-NOPE00", { waitUntil: "networkidle" });
check("Tracking unknown reference shows error", await page.locator('main [role="alert"]').isVisible());

/* ---------- Inquiry ---------- */
await page.goto(base + "/inquiry", { waitUntil: "networkidle" });
await page.click('button:has-text("Send demo inquiry")');
check("Inquiry validation error shown", await visible(page.locator('main [role="alert"]')));
await page.locator("form input").nth(0).fill("Ana Reyes");
await page.locator("form input").nth(1).fill("ana@example.com");
await page.fill("form textarea", "Can a two-tier cake be ready for a graduation on Saturday?");
await page.click('button:has-text("Send demo inquiry")');
await page.waitForSelector("text=Demo inquiry saved.");
const inqRef = (await page.locator('[role="status"] strong').textContent())?.trim();
check("Inquiry saved with reference", /^DEMO-INQ-/.test(inqRef ?? ""), inqRef);

/* ---------- Owner dashboard ---------- */
await page.goto(base + "/admin", { waitUntil: "networkidle" });
await page.fill('input[name="passcode"]', "wrong");
await page.click('button:has-text("Sign in")');
check("Dashboard rejects wrong passcode", await visible(page.locator('main [role="alert"]')));
await page.fill('input[name="passcode"]', process.env.ADMIN_PASSCODE ?? "mernels-demo");
await page.click('button:has-text("Sign in")');
await page.waitForSelector("h1:has-text('Orders')");
const row = page.locator("tr", { hasText: ref });
check("Dashboard lists the new order", (await row.count()) === 1);
await row.locator("select").selectOption("ready");
await row.locator('button:has-text("Update")').click();
await row.locator(`text=Saved ${ref}.`).waitFor();
await page.screenshot({ path: `${out}/04-dashboard-orders.png`, fullPage: true });
check("Dashboard select keeps the saved status", (await row.locator("select").inputValue()) === "ready");
await page.reload({ waitUntil: "networkidle" });
check("Saved status persists after reload", (await page.locator("tr", { hasText: ref }).locator("select").inputValue()) === "ready");
await page.goto(base + `/track?ref=${ref}`, { waitUntil: "networkidle" });
check("Status change visible on tracking page", (await page.locator('[aria-current="step"]').textContent())?.includes("Ready for pickup"));

await page.goto(base + "/admin/products", { waitUntil: "networkidle" });
const firstSize = page.locator('input[name="price"]').first();
await firstSize.fill("700");
await page.locator('button:has-text("Save size")').first().click();
await page.locator("text=Size saved.").first().waitFor();
const q2 = await api("/api/quote", { lines: [{ productId: "chocolate-heart", variantId: 1, qty: 1 }] });
check("Price edit flows into server pricing", q2.json.quote?.totalCents === 70000, String(q2.json.quote?.totalCents));
await firstSize.fill("650");
await page.locator('button:has-text("Save size")').first().click();
await page.locator("text=Size saved.").first().waitFor();
await page.screenshot({ path: `${out}/05-dashboard-products.png`, fullPage: true });

await page.goto(base + "/admin/branches", { waitUntil: "networkidle" });
const lb = page.locator("section", { hasText: "Los Baños" });
await lb.locator('input[name="is_open"]').uncheck();
await lb.locator('button:has-text("Save")').click();
await lb.locator("text=Branch saved.").waitFor();
const closed = await api(`/api/availability?branch=los-banos&date=${(await api("/api/availability?branch=x&date=x")).json.window.min}`);
check("Closing a branch blocks availability", closed.json.ok === false, closed.json.reason);
await lb.locator('input[name="is_open"]').check();
await lb.locator('button:has-text("Save")').click();
await lb.locator("text=Branch saved.").waitFor();

await page.goto(base + "/admin/inquiries", { waitUntil: "networkidle" });
const art = page.locator("article", { hasText: inqRef });
await art.locator("select").selectOption("replied");
await art.locator("textarea").fill("Yes, two-tier cakes need two days' notice. (demo reply)");
await art.locator('button:has-text("Save")').click();
await art.locator("text=Inquiry updated.").waitFor();
await page.goto(base + `/track?ref=${inqRef}`, { waitUntil: "networkidle" });
check("Inquiry reply visible to customer", await page.locator("text=two days' notice").isVisible());

await page.goto(base + "/admin/reports", { waitUntil: "networkidle" });
check("Reports render demo totals", await page.locator("text=Demo order value").isVisible());
await page.screenshot({ path: `${out}/06-dashboard-reports.png`, fullPage: true });

check("No browser console errors during flow", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();

fs.writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
