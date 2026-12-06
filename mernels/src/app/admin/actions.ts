"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkPasscode, endSession, requireAdmin, startSession } from "@/lib/auth";
import { q } from "@/lib/db";
import { setOrderStatus, STATUSES } from "@/lib/store";
import { OCCASIONS } from "@/lib/seed";

export type ActionState = { ok?: string; error?: string } | null;

export async function login(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!checkPasscode(String(fd.get("passcode") ?? ""))) return { error: "That passcode is not correct." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function updateOrderStatus(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const p = z.object({ ref: z.string().min(4), status: z.enum(STATUSES) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Choose a valid status." };
  const r = await setOrderStatus(p.data.ref, p.data.status);
  if (!r.ok) return { error: r.reason };
  revalidatePath("/admin");
  return { ok: `Saved ${p.data.ref}.` };
}

const money = z.coerce.number().min(0).max(1_000_000).transform((n) => Math.round(n * 100));
const productSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,40}$/, "Use 3-40 lowercase letters, numbers or dashes for the ID."),
  name: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(40),
  description: z.string().trim().max(400),
  asset_id: z.string().trim().min(2).max(40),
});

export async function saveProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const p = productSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0]?.message ?? "Check the product fields." };
  const occasions = fd.getAll("occasions").map(String).filter((o) => o in OCCASIONS);
  const active = fd.get("active") === "on";
  const greeting = fd.get("allows_greeting") === "on";
  const isNew = fd.get("is_new") === "1";
  if (isNew) {
    const price = money.safeParse(fd.get("first_price"));
    const label = String(fd.get("first_label") ?? "").trim();
    if (!price.success || label.length < 1) return { error: "A new cake needs a first size and price." };
    const exists = await q(`SELECT 1 FROM products WHERE id=$1`, [p.data.id]);
    if (exists.length) return { error: "A cake with that ID already exists." };
    await q(
      `INSERT INTO products (id,name,category,occasions,description,asset_id,allows_greeting,active,sort)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,(SELECT COALESCE(max(sort),0)+1 FROM products))`,
      [p.data.id, p.data.name, p.data.category, occasions, p.data.description, p.data.asset_id, greeting, active],
    );
    await q(`INSERT INTO variants (product_id,label,price_cents) VALUES ($1,$2,$3)`, [p.data.id, label.slice(0, 60), price.data]);
  } else {
    const r = await q(
      `UPDATE products SET name=$2, category=$3, occasions=$4, description=$5, asset_id=$6, allows_greeting=$7, active=$8 WHERE id=$1 RETURNING id`,
      [p.data.id, p.data.name, p.data.category, occasions, p.data.description, p.data.asset_id, greeting, active],
    );
    if (!r.length) return { error: "Cake not found." };
  }
  revalidatePath("/", "layout");
  return { ok: isNew ? "Cake added." : "Cake saved." };
}

export async function saveVariant(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const s = z
    .object({ product_id: z.string().min(2), id: z.string().optional(), label: z.string().trim().min(1).max(60), price: money })
    .safeParse(Object.fromEntries(fd));
  if (!s.success) return { error: "Enter a size label and a price of 0 or more." };
  const active = fd.get("active") === "on";
  if (s.data.id) {
    const r = await q(`UPDATE variants SET label=$2, price_cents=$3, active=$4 WHERE id=$1 AND product_id=$5 RETURNING id`, [
      Number(s.data.id), s.data.label, s.data.price, active, s.data.product_id,
    ]);
    if (!r.length) return { error: "Size not found." };
  } else {
    await q(`INSERT INTO variants (product_id,label,price_cents,active,sort) VALUES ($1,$2,$3,TRUE,(SELECT COALESCE(max(sort),0)+1 FROM variants WHERE product_id=$1))`, [
      s.data.product_id, s.data.label, s.data.price,
    ]);
  }
  revalidatePath("/", "layout");
  return { ok: "Size saved." };
}

export async function saveBranch(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const s = z
    .object({
      id: z.string().min(2),
      slot_capacity: z.coerce.number().int().min(0).max(200),
      capacity_note: z.string().trim().max(200),
      address_note: z.string().trim().max(200),
    })
    .safeParse(Object.fromEntries(fd));
  if (!s.success) return { error: "Capacity must be a whole number from 0 to 200." };
  const open = fd.get("is_open") === "on";
  const raw = String(fd.get("closed_dates") ?? "");
  const dates = Array.from(new Set(raw.split(/[\s,]+/).filter(Boolean)));
  if (dates.some((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d))) return { error: "Closed dates must be written as YYYY-MM-DD, separated by commas." };
  const r = await q(`UPDATE branches SET is_open=$2, slot_capacity=$3, capacity_note=$4, address_note=$5, closed_dates=$6 WHERE id=$1 RETURNING id`, [
    s.data.id, open, s.data.slot_capacity, s.data.capacity_note, s.data.address_note, dates.sort(),
  ]);
  if (!r.length) return { error: "Branch not found." };
  revalidatePath("/", "layout");
  return { ok: "Branch saved." };
}

export async function updateInquiry(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const s = z
    .object({ ref: z.string().min(4), status: z.enum(["new", "replied", "closed"]), reply_note: z.string().trim().max(600) })
    .safeParse(Object.fromEntries(fd));
  if (!s.success) return { error: "Choose a valid status." };
  const r = await q(`UPDATE inquiries SET status=$2, reply_note=$3 WHERE ref=$1 RETURNING id`, [s.data.ref, s.data.status, s.data.reply_note]);
  if (!r.length) return { error: "Inquiry not found." };
  revalidatePath("/admin/inquiries");
  return { ok: "Inquiry updated." };
}
