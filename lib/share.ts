import "server-only";
import { configured, serviceDb } from "./supabase";

export type Shared = { state: "open"; name: string; message: string } | { state: "waiting" };

/**
 * What the holder of a private link may see. Approved greetings always open. One still in the
 * queue opens too if nothing in it was flagged, so a friend is not kept waiting. Flagged ones
 * wait for the moderator, and a hidden greeting's link stops working at once.
 */
export async function getShared(token: string): Promise<Shared | null> {
  if (!/^[0-9a-f]{32}$/.test(token) || !configured()) return null;
  const { data, error } = await serviceDb().from("greetings").select("name, message, status, flags").eq("share_token", token).maybeSingle();
  if (error) throw new Error(`database: ${error.message}`);
  if (!data || data.status === "rejected") return null;
  if (data.status === "pending" && data.flags.length) return { state: "waiting" };
  return { state: "open", name: data.name, message: data.message };
}
