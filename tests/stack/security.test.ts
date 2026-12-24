import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { beforeAll, expect, it } from "vitest";

// Talks to the running local stack the way an attacker would: straight to the API, past the website.
const env = Object.fromEntries(readFileSync(".env.local", "utf8").split("\n").filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const make = (key: string) => createClient(env.SUPABASE_URL!, key, { auth: { persistSession: false } });
const anon = make(env.SUPABASE_ANON_KEY!), service = make(env.SUPABASE_SERVICE_ROLE_KEY!), stranger = make(env.SUPABASE_ANON_KEY!), admin = make(env.SUPABASE_ANON_KEY!);
const submit = (f: string, db = service) => db.rpc("submit_greeting", { p_name: "Sec", p_message: "secret test", p_flags: ["x"], p_fingerprint: f });
let id = "";
beforeAll(async () => {
  for (const [db, email] of [[stranger, "stranger@example.test"], [admin, "admin@example.test"]] as const) expect((await db.auth.signInWithPassword({ email, password: "test-password-only" })).error).toBeNull();
  expect((await submit("sec-" + Math.random())).data.status).toBe("ok");
  id = (await service.from("greetings").select("id").eq("message", "secret test").limit(1).single()).data!.id;
});

it("the public cannot see pending greetings, flags, admins or the throttle table", async () => {
  expect((await anon.from("greetings").select("id").eq("id", id)).data).toEqual([]);
  for (const c of ["flags", "share_token", "name_source"]) expect((await anon.from("greetings").select(c)).error, c).toBeTruthy();
  for (const t of ["admins", "submission_throttle"]) expect((await anon.from(t).select("*")).error).toBeTruthy();
  expect((await anon.from("official_portraits").select("path")).error).toBeTruthy();
});
it("the public cannot write, or skip the PII guard", async () => {
  expect((await anon.from("greetings").insert({ message: "0917", status: "approved" })).error).toBeTruthy();
  expect((await submit("x", anon)).error).toBeTruthy();
  expect((await anon.from("site_settings").update({ submissions_open: false }).eq("id", 1).select()).error).toBeTruthy();
});
it("a signed-in stranger sees and changes nothing", async () => {
  expect((await stranger.rpc("is_admin")).data).toBe(false);
  expect((await stranger.from("greetings").select("id")).data).toEqual([]);
  expect((await stranger.from("greetings").update({ status: "approved" }).eq("id", id).select("id")).data).toEqual([]);
  expect((await stranger.from("admins").insert({ user_id: id })).error).toBeTruthy();
  expect((await submit("x", stranger)).error).toBeTruthy();
  expect((await stranger.storage.from("photos").upload("x.webp", new Blob(["x"], { type: "image/webp" }))).error).toBeTruthy();
});
it("not even an admin can rewrite someone's words", async () => {
  expect((await admin.from("greetings").update({ message: "iba na" }).eq("id", id)).error).toBeTruthy();
});
it("approval is stamped with who and when, and hiding clears the feature", async () => {
  await admin.from("greetings").update({ status: "approved", featured: true }).eq("id", id);
  const a = (await service.from("greetings").select("approved_at, reviewed_by").eq("id", id).single()).data!;
  expect(a.approved_at).toBeTruthy(); expect(a.reviewed_by).toBeTruthy();
  await admin.from("greetings").update({ status: "rejected" }).eq("id", id);
  expect((await service.from("greetings").select("featured, approved_at").eq("id", id).single()).data).toEqual({ featured: false, approved_at: null });
  await admin.from("greetings").delete().eq("message", "secret test");
});
it("parallel floods stop at 30 an hour", async () => {
  const f = "flood-" + Math.random();
  const r = await Promise.all(Array.from({ length: 40 }, () => submit(f)));
  expect(r.filter((x) => x.data.status === "ok")).toHaveLength(30); expect(r.filter((x) => x.data.status === "throttled")).toHaveLength(10);
  await admin.from("greetings").delete().eq("message", "secret test");
});
it("a greeting cannot be stored without a name", async () => {
  for (const p_name of ["", "   "]) expect((await service.rpc("submit_greeting", { p_name, p_message: "secret test", p_flags: [], p_fingerprint: "noname" })).error).toBeTruthy();
});
