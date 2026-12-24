import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const env = () => ({
  url: process.env.SUPABASE_URL ?? "", anon: process.env.SUPABASE_ANON_KEY ?? "", service: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
});
export const configured = () => { const e = env(); return Boolean(e.url && e.anon && e.service); };

/**
 * Next keeps its own copy of fetch results, and that copy outlives a rebuild, so a page could
 * show greetings from before the last deploy. Pages are already cached for 30 seconds; the
 * database itself is always asked directly.
 */
const direct: typeof fetch = (input, init) => ((globalThis.fetch as typeof fetch & { _nextOriginalFetch?: typeof fetch })._nextOriginalFetch ?? globalThis.fetch)(input, init);
const stateless = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, global: { fetch: direct } };

/** Reads what the public may see. Row Level Security applies. */
export const publicDb = (): SupabaseClient => createClient(env().url, env().anon, stateless);
/** Bypasses Row Level Security. Only for submit_greeting and serving approved photo files. */
export const serviceDb = (): SupabaseClient => createClient(env().url, env().service, stateless);

/** Acts as the signed-in admin. Row Level Security applies. */
export async function sessionDb(): Promise<SupabaseClient> {
  const jar = await cookies();
  return createServerClient(env().url, env().anon, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* read-only during render; middleware refreshes the session */ } },
    },
  });
}

/** Returns the admin's own client, or null when the visitor is not an admin. */
export async function adminDb(): Promise<SupabaseClient | null> {
  if (!configured()) return null;
  const db = await sessionDb();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const { data } = await db.rpc("is_admin");
  return data === true ? db : null;
}
