import "server-only";
import { configured, publicDb } from "./supabase";
import type { Greeting, Photo, Portrait, Season, Settings } from "./types";

/**
 * With no keys, or while building, pages render empty and closed. At run time a
 * failed read throws, so the last good cached page keeps being served.
 */
async function read<T>(empty: T, run: () => Promise<T>): Promise<T> {
  if (!configured()) return empty;
  try { return await run(); } catch (e) {
    if (process.env.NEXT_PHASE === "phase-production-build") return empty;
    throw e;
  }
}
function must<T>(r: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (r.error || r.data == null) throw new Error(`database: ${r.error?.message ?? "no data"}`);
  return r.data;
}

export const getSettings = () => read<Settings>({ submissionsOpen: false, season: "christmas2026" }, async () => {
  const d = must(await publicDb().from("site_settings").select("submissions_open, season").eq("id", 1).single());
  return { submissionsOpen: d.submissions_open as boolean, season: d.season as Season };
});

export const WALL_PAGE = 60;
export const getWall = (before?: string, limit = WALL_PAGE) => read<{ greetings: Greeting[]; total: number }>({ greetings: [], total: 0 }, async () => {
  const db = publicDb();
  let q = db.from("greetings").select("id, name, message, featured, approved_at").eq("status", "approved").order("approved_at", { ascending: false }).order("id").limit(limit);
  if (before) q = q.lt("approved_at", before);
  const [rows, counted] = await Promise.all([q, db.from("greetings").select("id", { count: "exact", head: true }).eq("status", "approved")]);
  if (counted.error) throw new Error("database: count failed");
  return { greetings: must(rows).map(({ approved_at, ...g }) => ({ ...g, approvedAt: approved_at as string })), total: counted.count ?? 0 };
});

export const getPortraits = () => read<Portrait[]>([], async () =>
  must(await publicDb().from("official_portraits").select("id, body, alt, width, height, tone").eq("approved", true).order("body").order("created_at")) as Portrait[]);
export const getPhotos = () => read<Photo[]>([], async () =>
  must(await publicDb().from("public_photos").select("id, alt, width, height, tone").eq("approved", true).order("created_at", { ascending: false }).limit(24)) as Photo[]);
