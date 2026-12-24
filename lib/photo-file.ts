import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { serviceDb } from "./supabase";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const none = () => new Response(null, { status: 404 });

/** `admin` is the signed-in admin's client. Without it, only approved photos are served. */
export async function photoResponse(id: string, admin?: SupabaseClient): Promise<Response> {
  if (!UUID.test(id)) return none();
  const db = admin ?? serviceDb();
  const find = (t: string) => { const q = db.from(t).select("path").eq("id", id); return (admin ? q : q.eq("approved", true)).maybeSingle(); };
  const [a, b] = await Promise.all([find("official_portraits"), find("public_photos")]);
  if (a.error || b.error) return new Response(null, { status: 503 });
  const path = a.data?.path ?? b.data?.path;
  if (!path) return none();
  const { data, error } = await db.storage.from("photos").download(path);
  if (error || !data) return new Response(null, { status: 502 });
  return new Response(data, { headers: { "Content-Type": path.endsWith(".webp") ? "image/webp" : "image/jpeg", "Cache-Control": admin ? "private, no-store" : "public, max-age=300, s-maxage=300" } });
}
