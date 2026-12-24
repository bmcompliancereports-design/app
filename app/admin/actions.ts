"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminDb, configured, sessionDb } from "@/lib/supabase";
import type { GreetingStatus, PhotoKind } from "@/lib/types";

async function need() { const db = await adminDb(); if (!db) redirect("/admin"); return db; }
const refresh = () => { for (const p of ["/", "/kapitbati", "/kapitbati/tv", "/admin"]) revalidatePath(p); };
/** Zero changed rows means the change did not happen, so say so rather than look successful. */
function done(r: { data: unknown[] | null; error: { message: string } | null }) { if (r.error || !r.data?.length) throw new Error(r.error?.message ?? "Walang nabago."); refresh(); }
const table = (k: PhotoKind) => (k === "community" ? "public_photos" : "official_portraits");

export async function signIn(_: string, form: FormData): Promise<string> {
  if (!configured()) return "Hindi pa nakakabit ang database.";
  const db = await sessionDb();
  const { error } = await db.auth.signInWithPassword({ email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") });
  if (error) return error.status === 400 ? "Mali ang email o password." : "Hindi makapag-sign in ngayon. Subukan ulit.";
  const { data } = await db.rpc("is_admin");
  if (data !== true) { await db.auth.signOut(); return "Walang pahintulot ang account na ito."; }
  redirect("/admin");
}
export async function signOut() { await (await sessionDb()).auth.signOut(); redirect("/admin"); }

export async function setStatus(id: string, status: GreetingStatus) { done(await (await need()).from("greetings").update({ status }).eq("id", id).select("id")); }
export async function setFeatured(id: string, featured: boolean) { done(await (await need()).from("greetings").update({ featured }).eq("id", id).eq("status", "approved").select("id")); }
export async function eraseGreeting(id: string) { done(await (await need()).from("greetings").delete().eq("id", id).eq("status", "rejected").select("id")); }
export async function setSubmissionsOpen(open: boolean) { done(await (await need()).from("site_settings").update({ submissions_open: open }).eq("id", 1).select("id")); }

export async function addPhoto(form: FormData): Promise<string> {
  const db = await need();
  const file = form.get("file"), kind = String(form.get("kind")) as PhotoKind, alt = String(form.get("alt") ?? "").trim().slice(0, 200);
  const width = Number(form.get("width")), height = Number(form.get("height")), tone = String(form.get("tone"));
  if (!(file instanceof File) || !["SB", "SK", "community"].includes(kind) || !["image/webp", "image/jpeg"].includes(file.type)) return "Hindi mabasa ang larawan.";
  if (alt.length < 4) return "Ilarawan po ang larawan.";
  const path = `${randomUUID()}.${file.type === "image/webp" ? "webp" : "jpg"}`;
  const up = await db.storage.from("photos").upload(path, file, { contentType: file.type });
  if (up.error) return "Hindi na-upload ang larawan. Subukan ulit.";
  const { error } = await db.from(table(kind)).insert({ path, alt, width, height, tone, ...(kind === "community" ? {} : { body: kind }) });
  if (error) { await db.storage.from("photos").remove([path]); return "Hindi naitala ang larawan. Subukan ulit."; }
  revalidatePath("/admin");
  return "";
}
export async function setPhotoApproved(kind: PhotoKind, id: string, approved: boolean) { done(await (await need()).from(table(kind)).update({ approved }).eq("id", id).select("id")); }
export async function deletePhoto(kind: PhotoKind, id: string) {
  const db = await need();
  const r = await db.from(table(kind)).delete().eq("id", id).select("path");
  const path = (r.data as { path: string }[] | null)?.[0]?.path;
  if (path) await db.storage.from("photos").remove([path]);
  done(r);
}
