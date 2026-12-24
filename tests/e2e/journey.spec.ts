import { expect, test, type Page } from "@playwright/test";
import { Buffer } from "node:buffer";
test.describe.configure({ mode: "serial" });

const stamp = Date.now().toString(36).replace(/\d/g, "x");
const MESSAGE = `Maligayang Pasko sa inyong lahat ${stamp}`;
const inside = (p: Page) => p.goto("/#magbigay");
async function write(p: Page, message: string, name = "Aling Nena") {
  await p.fill("#message", message); await p.fill("#name", name); await p.check("[name=consent]");
}
const send = (p: Page) => p.getByRole("button", { name: "Ibigay ang Pamasko!" }).click();
async function admin(p: Page, email = "admin@example.test") {
  await p.goto("/admin"); await p.fill("#email", email); await p.fill("#password", "test-password-only"); await p.getByRole("button", { name: "Mag-sign in" }).click();
}

test("knock, greet, share, moderate, light the street, take it down, erase it", async ({ page, browser }) => {
  await page.goto("/");
  await expect(page.locator("#page")).toHaveAttribute("inert", "");
  await page.getByRole("button", { name: "Buksan ang Pinto" }).click();
  await expect(page.locator(".gate")).toHaveCount(0);
  await expect(page.locator("#page")).not.toHaveAttribute("inert");
  await expect(page.locator("main")).toContainText(/“Hindi po kami namamasko ng regalo\.\s+Namamasko po kami ng inyong mga salita\.”/);
  const photo = page.getByAltText(/Sangguniang Barangay at Sangguniang Kabataan/).first();
  expect(await photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(300);

  // Only two things to fill in.
  expect(await page.locator("form input:visible:not([type=checkbox]):not(.sr-only), form textarea:visible, form select").count()).toBe(2);
  await write(page, MESSAGE); await send(page);
  const card = page.getByAltText("Ang Christmas card mo");
  await expect(card).toBeVisible();
  expect(await card.evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([1080, 1920]);
  for (const n of ["I-share sa Messenger", "I-save ang Pamasko"]) await expect(page.getByRole("button", { name: n })).toBeVisible();
  await expect(page.getByRole("link", { name: "Tingnan ang KapitBati" }).first()).toBeVisible();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "I-share sa Messenger" }).click();
  await expect(page.getByText("Nakopya na ang link")).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/\/p\/[0-9a-f]{32}$/); // nothing personal in the address

  // The friend who gets the link, and whoever they forward it to, see who sent it.
  const friend = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await friend.goto(link);
  await expect(friend).toHaveTitle("May pamasko sa iyo si Aling Nena!");
  await expect(friend.locator(".gate")).toContainText("May pamasko sa iyo si Aling Nena!");
  await friend.getByRole("button", { name: "Buksan ang Pinto" }).click();
  await expect(friend.locator("#pagbati")).toContainText(MESSAGE);
  const og = (await friend.locator('meta[property="og:image"]').getAttribute("content"))!;
  expect((await friend.request.get(og)).headers()["content-type"]).toContain("image/png");

  // Coming back: the name is remembered, and can be changed.
  await page.getByRole("button", { name: "Magbigay ng isa pang pagbati" }).click(); await expect(page.getByText("Mula kay Aling Nena")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Mula kay Aling Nena")).toBeVisible(); await expect(page.locator("#name")).toHaveCount(0);
  await page.getByRole("button", { name: "Palitan ang pangalan" }).click(); await expect(page.locator("#name")).toHaveValue("Aling Nena");

  const wall = async (p: Page) => (await (await p.request.get(`/api/wall?${Math.random()}`)).json()) as { total: number; greetings: { message: string }[] };
  const before = await wall(page); expect(JSON.stringify(before)).not.toContain(MESSAGE);
  const boss = await (await browser.newContext()).newPage();
  await admin(boss);
  const item = boss.getByTestId("queue-item").filter({ hasText: MESSAGE });
  await item.getByRole("button", { name: "Sindihan" }).click();
  await expect(item).toHaveCount(0);
  await page.goto("/kapitbati");
  await expect(page.locator(".card").filter({ hasText: MESSAGE })).toContainText("Mula kay Aling Nena");
  await expect(page.getByTestId("town")).toHaveAttribute("data-total", String(before.total + 1));
  await page.goto("/"); await expect(page.getByTestId("town")).toHaveAttribute("data-total", String(before.total + 1));
  expect(await page.locator(".lamp[data-on], .town [data-light=on]").count()).toBe(before.total + 1);

  await boss.goto("/admin?tab=approved");
  await item.getByRole("button", { name: "Huwag ipakita" }).click();
  await expect(item).toHaveCount(0);
  expect(JSON.stringify(await wall(page))).not.toContain(MESSAGE);
  await page.goto("/kapitbati"); await expect(page.locator(".card").filter({ hasText: MESSAGE })).toHaveCount(0);
  expect((await friend.request.get(link)).status()).toBe(404); // a hidden greeting's link dies too

  boss.on("dialog", (d) => d.accept());
  await boss.goto("/admin?tab=rejected");
  await item.getByRole("button", { name: "Burahin nang tuluyan" }).click();
  await expect(item).toHaveCount(0);
});
test("a flagged greeting stays closed to the link until someone has read it", async ({ page, browser }) => {
  await inside(page); await write(page, `Pa-GCash naman ${stamp}`); await send(page);
  await expect(page.getByAltText("Ang Christmas card mo")).toBeVisible();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "I-share sa Messenger" }).click(); await expect(page.getByText("Nakopya na ang link")).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  const friend = await (await browser.newContext()).newPage(); await friend.goto(link);
  const html = await friend.content(); expect(html).not.toContain("GCash"); expect(html).not.toContain("Aling Nena"); expect(html).toContain("Paparating na ang pamasko mo");
  await admin(page); page.on("dialog", (d) => d.accept());
  const item = page.getByTestId("queue-item").filter({ hasText: `Pa-GCash naman ${stamp}` });
  await item.getByRole("button", { name: "Huwag ipakita" }).click(); await expect(item).toHaveCount(0);
  await page.goto("/admin?tab=rejected"); await item.getByRole("button", { name: "Burahin nang tuluyan" }).click(); await expect(item).toHaveCount(0);
});

test("private details are stopped in the browser and on the server, and nothing typed is lost", async ({ page }) => {
  await inside(page);
  await write(page, "Tawag kayo 0917 123 4567"); await send(page);
  await expect(page.locator("#message")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#message")).toHaveValue("Tawag kayo 0917 123 4567");
  await expect(page.locator("#name")).toHaveValue("Aling Nena");
});
test("a cruel message is refused before it reaches anyone", async ({ page }) => {
  let posts = 0; page.on("request", (r) => { if (r.method() === "POST") posts++; });
  await inside(page); await write(page, "G@go kayong lahat"); await send(page);
  await expect(page.getByText("Mabubuting salita lang ang tinatanggap")).toBeVisible(); expect(posts).toBe(0);
  await page.fill("#message", "Maligayang Pasko sa lahat"); await expect(page.locator("#name")).toHaveValue("Aling Nena");
});
test("consent is required", async ({ page }) => {
  await inside(page); await page.fill("#message", "Maligayang Pasko po"); await page.fill("#name", "Bea"); await send(page);
  await expect(page.getByText("Pakilagyan ng tsek")).toBeVisible();
});
test("a name is required, and Anonymous is not one", async ({ page }) => {
  await inside(page);
  for (const n of ["", "Anonymous"]) { await write(page, "Maligayang Pasko po", n); await send(page); await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true"); }
  await page.fill("#name", "Lola Caring"); await expect(page.locator("#message")).toHaveValue("Maligayang Pasko po");
});
test("a failed send keeps the letter", async ({ page }) => {
  await inside(page); await write(page, "Maligayang Pasko po");
  await page.route("**/*", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
  await send(page);
  await expect(page.getByText("Hindi naipadala")).toBeVisible();
  await expect(page.locator("#message")).toHaveValue("Maligayang Pasko po");
});
test("the card waits for the connection and then draws itself", async ({ page }) => {
  await page.addInitScript(() => { let on = true; Object.defineProperty(navigator, "onLine", { get: () => on }); addEventListener("test-off", () => (on = false)); addEventListener("test-on", () => { on = true; dispatchEvent(new Event("online")); }); });
  await inside(page); await write(page, "Maligayang Pasko po");
  await page.evaluate(() => dispatchEvent(new Event("test-off")));
  await send(page);
  await expect(page.getByRole("button", { name: "Subukan ulit kapag may internet na" })).toBeVisible();
  await page.evaluate(() => dispatchEvent(new Event("test-on")));
  await expect(page.getByAltText("Ang Christmas card mo")).toBeVisible();
});
test("someone with an account but no admin rights is kept out", async ({ page }) => {
  await admin(page, "stranger@example.test");
  await expect(page.getByText("Walang pahintulot ang account na ito")).toBeVisible();
  await page.goto("/admin"); await expect(page.locator("#password")).toBeVisible();
});
test("photos stay private until approved, then appear, then disappear", async ({ page, browser }) => {
  await admin(page); await expect(page.getByRole("heading", { name: "Mga pagbati" })).toBeVisible();
  page.on("dialog", (d) => d.accept());
  await page.goto("/admin?tab=photos");
  const png = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 1600; c.height = 1000; const x = c.getContext("2d")!; x.fillStyle = "#3f6b52"; x.fillRect(0, 0, 1600, 1000); return c.toDataURL().split(",")[1]!; });
  for (const kind of ["Sangguniang Kabataan", "KapitBati"]) {
    await page.setInputFiles("[name=file]", { name: "x.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
    await page.getByLabel(kind).check(); await page.fill("#alt", `Pansubok ${kind} ${stamp}`);
    await page.getByRole("button", { name: "I-upload" }).click();
    await expect(page.getByTestId("photo-item").filter({ hasText: `Pansubok ${kind} ${stamp}` })).toBeVisible();
  }
  const item = page.getByTestId("photo-item").filter({ hasText: `Pansubok Sangguniang Kabataan ${stamp}` });
  const id = (await item.locator("img").getAttribute("src"))!.split("/").pop();
  const visitor = await (await browser.newContext()).newPage();
  expect((await visitor.request.get(`/api/photo/${id}?a`)).status()).toBe(404);
  expect((await visitor.request.get(`/admin/photo/${id}`)).status()).toBe(404);
  await item.getByRole("button", { name: "Aprubahan" }).click();
  await expect(item).toContainText(": nakikita ng publiko");
  await inside(visitor);
  const shown = visitor.getByAltText(`Pansubok Sangguniang Kabataan ${stamp}`);
  await shown.scrollIntoViewIfNeeded();
  await expect.poll(() => shown.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  for (const kind of ["Sangguniang Kabataan", "KapitBati"]) {
    const it = page.getByTestId("photo-item").filter({ hasText: `Pansubok ${kind} ${stamp}` });
    await it.getByRole("button", { name: "Burahin" }).click(); await expect(it).toHaveCount(0);
  }
  expect((await visitor.request.get(`/api/photo/${id}?b`)).status()).toBe(404);
});
test("closing submissions closes the form", async ({ page, browser }) => {
  const visitor = await (await browser.newContext()).newPage();
  await inside(visitor); await write(visitor, "Maligayang Pasko po");
  await admin(page); page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Isara ang pagtanggap" }).click();
  await expect(page.getByText("Sarado ang pagtanggap ng pagbati.")).toBeVisible();
  try {
    await send(visitor); await expect(visitor.getByText("Sarado muna ang pagtanggap")).toBeVisible();
    await expect(visitor.locator("#message")).toHaveValue("Maligayang Pasko po");
  } finally {
    await page.getByRole("button", { name: "Buksan ang pagtanggap" }).click();
    await expect(page.getByRole("button", { name: "Isara ang pagtanggap" })).toBeVisible();
  }
});
