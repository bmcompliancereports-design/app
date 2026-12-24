"use server";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { guard, type Draft, type Field } from "@/lib/pii-guard";
import { configured, serviceDb } from "@/lib/supabase";

export type SendState = {
  status: "idle" | "sent" | "invalid" | "closed" | "throttled" | "failed";
  draft: Draft; errors: Partial<Record<Field | "consent", string>>;
  /** Opaque token for the private share link. */
  token?: string;
};

export async function sendGreeting(_: SendState, form: FormData): Promise<SendState> {
  const text = (k: string) => { const v = form.get(k); return typeof v === "string" ? v.slice(0, 2000) : ""; };
  const draft: Draft = { name: text("name"), message: text("message") };
  const { clean, errors, flags } = guard(draft);
  const all: SendState["errors"] = { ...errors };
  if (form.get("consent") !== "on") all.consent = "Pakilagyan ng tsek para maipakita namin ang pagbati mo.";
  if (Object.keys(all).length) return { status: "invalid", draft, errors: all };
  // Hidden field that only bots fill in. Answer as if it worked, and store nothing.
  if (text("website")) return { status: "sent", draft: clean, errors: {} };
  if (!configured()) return { status: "closed", draft, errors: {} };

  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const fingerprint = createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!).update(`${day}|${ip}`).digest("hex");
  try {
    const { data, error } = await serviceDb().rpc("submit_greeting", { p_name: clean.name, p_message: clean.message, p_flags: flags, p_fingerprint: fingerprint });
    if (error) throw new Error(error.message);
    if (data.status === "ok") return { status: "sent", draft: clean, errors: {}, token: data.token };
    return { status: data.status === "closed" ? "closed" : "throttled", draft, errors: {} };
  } catch (e) {
    console.error("submit_greeting failed:", e instanceof Error ? e.message : e);
    return { status: "failed", draft, errors: {} };
  }
}
