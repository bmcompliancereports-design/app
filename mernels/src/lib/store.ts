import "server-only";
import { q, q1 } from "./db";
import {
  BOOKING_WINDOW_DAYS,
  GREETING_FEE_CENTS,
  GREETING_MAX,
  LEAD_DAYS,
  PICKUP_SLOTS,
} from "./seed";

export type Variant = { id: number; label: string; price_cents: number; active: boolean };
export type Product = {
  id: string;
  name: string;
  category: string;
  occasions: string[];
  description: string;
  asset_id: string;
  allows_greeting: boolean;
  active: boolean;
  sort: number;
  variants: Variant[];
};
export type Branch = {
  id: string;
  name: string;
  town: string;
  address_note: string;
  is_open: boolean;
  slot_capacity: number;
  closed_dates: string[];
  capacity_note: string;
};

export const STATUSES = ["received", "confirmed", "baking", "ready", "picked_up", "cancelled"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = {
  received: "Received",
  confirmed: "Confirmed",
  baking: "Being prepared",
  ready: "Ready for pickup",
  picked_up: "Picked up",
  cancelled: "Cancelled",
};

/* ---------- dates (Asia/Manila) ---------- */

export function manilaToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
}
export function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function bookingWindow() {
  const today = manilaToday();
  return { min: addDays(today, LEAD_DAYS), max: addDays(today, BOOKING_WINDOW_DAYS) };
}
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/* ---------- catalogue ---------- */

export async function listProducts(opts: { q?: string; occasion?: string; category?: string; includeInactive?: boolean } = {}) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (!opts.includeInactive) where.push("p.active");
  if (opts.q) {
    params.push(`%${opts.q.toLowerCase()}%`);
    where.push(`(lower(p.name) LIKE $${params.length} OR lower(p.description) LIKE $${params.length} OR lower(p.category) LIKE $${params.length})`);
  }
  if (opts.occasion) {
    params.push(opts.occasion);
    where.push(`$${params.length} = ANY(p.occasions)`);
  }
  if (opts.category) {
    params.push(opts.category);
    where.push(`p.category = $${params.length}`);
  }
  const products = await q<Omit<Product, "variants">>(
    `SELECT p.* FROM products p ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY p.sort, p.name`,
    params,
  );
  if (!products.length) return [] as Product[];
  const variants = await q<Variant & { product_id: string }>(
    `SELECT id, product_id, label, price_cents, active FROM variants WHERE product_id = ANY($1) ORDER BY sort, id`,
    [products.map((p) => p.id)],
  );
  return products.map((p) => ({
    ...p,
    variants: variants.filter((v) => v.product_id === p.id && (opts.includeInactive || v.active)),
  })) as Product[];
}

export async function getProduct(id: string, includeInactive = false) {
  const p = await q1<Omit<Product, "variants">>(`SELECT * FROM products WHERE id = $1 ${includeInactive ? "" : "AND active"}`, [id]);
  if (!p) return null;
  const variants = await q<Variant>(
    `SELECT id, label, price_cents, active FROM variants WHERE product_id = $1 ${includeInactive ? "" : "AND active"} ORDER BY sort, id`,
    [id],
  );
  return { ...p, variants } as Product;
}

export async function listCategories() {
  const rows = await q<{ category: string }>(`SELECT DISTINCT category FROM products WHERE active ORDER BY category`);
  return rows.map((r) => r.category);
}

export async function listBranches(includeClosed = true) {
  return q<Branch>(
    `SELECT id, name, town, address_note, is_open, slot_capacity, closed_dates, capacity_note FROM branches ${includeClosed ? "" : "WHERE is_open"} ORDER BY sort, name`,
  );
}

/* ---------- availability ---------- */

export type SlotAvailability = { slot: string; remaining: number; capacity: number };
export type Availability =
  | { ok: true; branch: Branch; date: string; slots: SlotAvailability[] }
  | { ok: false; reason: string };

export async function availability(branchId: string, date: string): Promise<Availability> {
  if (!ISO_DATE.test(date)) return { ok: false, reason: "Choose a valid date." };
  const branch = await q1<Branch>(`SELECT * FROM branches WHERE id = $1`, [branchId]);
  if (!branch) return { ok: false, reason: "Choose a branch." };
  if (!branch.is_open) return { ok: false, reason: `${branch.name} is not taking pickup orders right now.` };
  const { min, max } = bookingWindow();
  if (date < min) return { ok: false, reason: `The earliest pickup date is ${min}.` };
  if (date > max) return { ok: false, reason: `Pickup can be booked up to ${max}.` };
  if (branch.closed_dates.includes(date)) return { ok: false, reason: `${branch.name} is closed on ${date}.` };
  const used = await q<{ pickup_slot: string; n: number }>(
    `SELECT o.pickup_slot, COALESCE(sum(i.qty),0)::int AS n
       FROM orders o JOIN order_items i ON i.order_id = o.id
      WHERE o.branch_id = $1 AND o.pickup_date = $2 AND o.status <> 'cancelled'
      GROUP BY o.pickup_slot`,
    [branchId, date],
  );
  const slots = PICKUP_SLOTS.map((slot) => {
    const n = used.find((u) => u.pickup_slot === slot)?.n ?? 0;
    return { slot, capacity: branch.slot_capacity, remaining: Math.max(0, branch.slot_capacity - n) };
  });
  return { ok: true, branch, date, slots };
}

/* ---------- pricing ---------- */

export type CartLine = { productId: string; variantId: number; qty: number; occasion?: string; greeting?: string };
export type PricedLine = CartLine & {
  productName: string;
  variantLabel: string;
  unitCents: number;
  greetingCents: number;
  lineCents: number;
  occasion: string;
  greeting: string;
};
export type Quote = { lines: PricedLine[]; subtotalCents: number; greetingCents: number; totalCents: number; cakes: number };

export function cleanGreeting(s: string | undefined) {
  return (s ?? "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, GREETING_MAX);
}

export async function quote(lines: CartLine[]): Promise<{ ok: true; quote: Quote } | { ok: false; reason: string }> {
  if (!Array.isArray(lines) || lines.length === 0) return { ok: false, reason: "Your cart is empty." };
  if (lines.length > 20) return { ok: false, reason: "Too many lines in one order." };
  const priced: PricedLine[] = [];
  for (const l of lines) {
    const qty = Math.trunc(Number(l.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > 10) return { ok: false, reason: "Quantity must be between 1 and 10." };
    const row = await q1<{ name: string; allows_greeting: boolean; occasions: string[]; label: string; price_cents: number }>(
      `SELECT p.name, p.allows_greeting, p.occasions, v.label, v.price_cents
         FROM variants v JOIN products p ON p.id = v.product_id
        WHERE v.id = $1 AND p.id = $2 AND v.active AND p.active`,
      [Number(l.variantId), String(l.productId)],
    );
    if (!row) return { ok: false, reason: "An item in your cart is no longer available." };
    const greeting = row.allows_greeting ? cleanGreeting(l.greeting) : "";
    const occasion = l.occasion && row.occasions.includes(l.occasion) ? l.occasion : "";
    const greetingCents = greeting ? GREETING_FEE_CENTS * qty : 0;
    priced.push({
      productId: String(l.productId),
      variantId: Number(l.variantId),
      qty,
      occasion,
      greeting,
      productName: row.name,
      variantLabel: row.label,
      unitCents: row.price_cents,
      greetingCents,
      lineCents: row.price_cents * qty + greetingCents,
    });
  }
  const subtotalCents = priced.reduce((s, l) => s + l.unitCents * l.qty, 0);
  const greetingCents = priced.reduce((s, l) => s + l.greetingCents, 0);
  return {
    ok: true,
    quote: { lines: priced, subtotalCents, greetingCents, totalCents: subtotalCents + greetingCents, cakes: priced.reduce((s, l) => s + l.qty, 0) },
  };
}

/* ---------- orders ---------- */

function makeRef(prefix: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `${prefix}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

export type OrderInput = {
  lines: CartLine[];
  branchId: string;
  date: string;
  slot: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
};

export async function createOrder(input: OrderInput): Promise<{ ok: true; ref: string } | { ok: false; reason: string; field?: string }> {
  const name = String(input.name ?? "").trim().slice(0, 80);
  const phone = String(input.phone ?? "").trim().slice(0, 30);
  const email = String(input.email ?? "").trim().slice(0, 120);
  const notes = String(input.notes ?? "").trim().slice(0, 300);
  if (name.length < 2) return { ok: false, reason: "Enter the name for pickup.", field: "name" };
  if (!/^[+0-9 ()-]{7,30}$/.test(phone)) return { ok: false, reason: "Enter a phone number we can reach.", field: "phone" };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, reason: "Check the email address.", field: "email" };
  if (!(PICKUP_SLOTS as readonly string[]).includes(input.slot)) return { ok: false, reason: "Choose a pickup time.", field: "slot" };

  const priced = await quote(input.lines);
  if (!priced.ok) return priced;
  const avail = await availability(input.branchId, input.date);
  if (!avail.ok) return { ok: false, reason: avail.reason, field: "date" };
  const slot = avail.slots.find((s) => s.slot === input.slot)!;
  if (slot.remaining < priced.quote.cakes)
    return {
      ok: false,
      reason: slot.remaining === 0 ? `The ${input.slot} window is full. Choose another time.` : `Only ${slot.remaining} more cake(s) fit in the ${input.slot} window.`,
      field: "slot",
    };

  const ref = makeRef("DEMO");
  const qz = priced.quote;
  // Conditional insert re-checks capacity in the same statement.
  const inserted = await q1<{ id: number }>(
    `INSERT INTO orders (ref, branch_id, pickup_date, pickup_slot, customer_name, phone, email, notes, subtotal_cents, greeting_cents, total_cents)
     SELECT $1,$2,$3::date,$4,$5,$6,$7,$8,$9,$10,$11
      WHERE (SELECT COALESCE(sum(i.qty),0) FROM orders o JOIN order_items i ON i.order_id=o.id
              WHERE o.branch_id=$2 AND o.pickup_date=$3::date AND o.pickup_slot=$4 AND o.status<>'cancelled') + $12
            <= (SELECT slot_capacity FROM branches WHERE id=$2 AND is_open)
     RETURNING id`,
    [ref, input.branchId, input.date, input.slot, name, phone, email, notes, qz.subtotalCents, qz.greetingCents, qz.totalCents, qz.cakes],
  );
  if (!inserted) return { ok: false, reason: "That pickup window just filled up. Choose another time.", field: "slot" };
  try {
    for (const l of qz.lines) {
      await q(
        `INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_label, unit_cents, qty, occasion, greeting)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [inserted.id, l.productId, l.variantId, l.productName, l.variantLabel, l.unitCents, l.qty, l.occasion, l.greeting],
      );
    }
    await q(`INSERT INTO order_events (order_id, status) VALUES ($1, 'received')`, [inserted.id]);
  } catch (e) {
    await q(`DELETE FROM orders WHERE id = $1`, [inserted.id]);
    throw e;
  }
  return { ok: true, ref };
}

export type OrderDetail = {
  id: number;
  ref: string;
  branch_id: string;
  branch_name: string;
  pickup_date: string;
  pickup_slot: string;
  status: Status;
  customer_name: string;
  phone: string;
  email: string;
  notes: string;
  subtotal_cents: number;
  greeting_cents: number;
  total_cents: number;
  created_at: string;
  items: { product_name: string; variant_label: string; unit_cents: number; qty: number; occasion: string; greeting: string }[];
  events: { status: Status; at: string }[];
};

const ORDER_SELECT = `SELECT o.id, o.ref, o.branch_id, b.name AS branch_name, to_char(o.pickup_date,'YYYY-MM-DD') AS pickup_date,
  o.pickup_slot, o.status, o.customer_name, o.phone, o.email, o.notes, o.subtotal_cents, o.greeting_cents, o.total_cents,
  to_char(o.created_at AT TIME ZONE 'Asia/Manila','YYYY-MM-DD HH24:MI') AS created_at
  FROM orders o JOIN branches b ON b.id = o.branch_id`;

export async function getOrder(ref: string): Promise<OrderDetail | null> {
  const o = await q1<Omit<OrderDetail, "items" | "events">>(`${ORDER_SELECT} WHERE o.ref = $1`, [ref.trim().toUpperCase()]);
  if (!o) return null;
  const items = await q<OrderDetail["items"][number]>(
    `SELECT product_name, variant_label, unit_cents, qty, occasion, greeting FROM order_items WHERE order_id=$1 ORDER BY id`,
    [o.id],
  );
  const events = await q<OrderDetail["events"][number]>(
    `SELECT status, to_char(at AT TIME ZONE 'Asia/Manila','YYYY-MM-DD HH24:MI') AS at FROM order_events WHERE order_id=$1 ORDER BY id`,
    [o.id],
  );
  return { ...o, items, events };
}

export async function listOrders(filter: { status?: string; branch?: string; date?: string } = {}) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filter.status) { params.push(filter.status); where.push(`o.status = $${params.length}`); }
  if (filter.branch) { params.push(filter.branch); where.push(`o.branch_id = $${params.length}`); }
  if (filter.date && ISO_DATE.test(filter.date)) { params.push(filter.date); where.push(`o.pickup_date = $${params.length}::date`); }
  return q<Omit<OrderDetail, "items" | "events"> & { cakes: number }>(
    `${ORDER_SELECT.replace("FROM orders o", ", (SELECT COALESCE(sum(qty),0)::int FROM order_items WHERE order_id=o.id) AS cakes FROM orders o")}
     ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY o.pickup_date DESC, o.pickup_slot, o.id DESC LIMIT 300`,
    params,
  );
}

export async function setOrderStatus(ref: string, status: string) {
  if (!(STATUSES as readonly string[]).includes(status)) return { ok: false as const, reason: "Unknown status." };
  const row = await q1<{ id: number }>(`UPDATE orders SET status=$2, updated_at=now() WHERE ref=$1 RETURNING id`, [ref, status]);
  if (!row) return { ok: false as const, reason: "Order not found." };
  await q(`INSERT INTO order_events (order_id, status) VALUES ($1,$2)`, [row.id, status]);
  return { ok: true as const };
}

/* ---------- inquiries ---------- */

export async function createInquiry(input: { name: string; contact: string; branchId?: string; topic: string; message: string }) {
  const name = String(input.name ?? "").trim().slice(0, 80);
  const contact = String(input.contact ?? "").trim().slice(0, 120);
  const message = String(input.message ?? "").trim().slice(0, 1200);
  const topic = ["custom-cake", "bulk-order", "existing-order", "other"].includes(input.topic) ? input.topic : "other";
  if (name.length < 2) return { ok: false as const, reason: "Enter your name.", field: "name" };
  if (contact.length < 5) return { ok: false as const, reason: "Enter a phone number or email.", field: "contact" };
  if (message.length < 10) return { ok: false as const, reason: "Tell us a little more (at least 10 characters).", field: "message" };
  const branch = input.branchId ? await q1(`SELECT id FROM branches WHERE id=$1`, [input.branchId]) : null;
  const ref = makeRef("DEMO-INQ");
  await q(`INSERT INTO inquiries (ref,name,contact,branch_id,topic,message) VALUES ($1,$2,$3,$4,$5,$6)`, [
    ref, name, contact, branch ? input.branchId : null, topic, message,
  ]);
  return { ok: true as const, ref };
}

export async function getInquiry(ref: string) {
  return q1<{ ref: string; name: string; topic: string; status: string; reply_note: string; created_at: string }>(
    `SELECT ref, name, topic, status, reply_note, to_char(created_at AT TIME ZONE 'Asia/Manila','YYYY-MM-DD HH24:MI') AS created_at FROM inquiries WHERE ref=$1`,
    [ref.trim().toUpperCase()],
  );
}

export async function listInquiries(status?: string) {
  return q<{ id: number; ref: string; name: string; contact: string; branch_id: string | null; topic: string; message: string; status: string; reply_note: string; created_at: string }>(
    `SELECT id, ref, name, contact, branch_id, topic, message, status, reply_note,
            to_char(created_at AT TIME ZONE 'Asia/Manila','YYYY-MM-DD HH24:MI') AS created_at
       FROM inquiries ${status ? "WHERE status=$1" : ""} ORDER BY created_at DESC LIMIT 200`,
    status ? [status] : [],
  );
}

/* ---------- reports ---------- */

export async function report() {
  const byStatus = await q<{ status: Status; n: number; total: number }>(
    `SELECT status, count(*)::int AS n, COALESCE(sum(total_cents),0)::int AS total FROM orders GROUP BY status`,
  );
  const byBranch = await q<{ name: string; n: number; total: number }>(
    `SELECT b.name, count(o.id)::int AS n, COALESCE(sum(o.total_cents) FILTER (WHERE o.status<>'cancelled'),0)::int AS total
       FROM branches b LEFT JOIN orders o ON o.branch_id=b.id GROUP BY b.name, b.sort ORDER BY b.sort`,
  );
  const byProduct = await q<{ product_name: string; cakes: number }>(
    `SELECT i.product_name, sum(i.qty)::int AS cakes FROM order_items i JOIN orders o ON o.id=i.order_id
      WHERE o.status<>'cancelled' GROUP BY i.product_name ORDER BY cakes DESC`,
  );
  const upcoming = await q<{ d: string; cakes: number }>(
    `SELECT to_char(o.pickup_date,'YYYY-MM-DD') AS d, sum(i.qty)::int AS cakes FROM orders o JOIN order_items i ON i.order_id=o.id
      WHERE o.status NOT IN ('cancelled','picked_up') AND o.pickup_date >= $1::date GROUP BY o.pickup_date ORDER BY o.pickup_date LIMIT 14`,
    [manilaToday()],
  );
  const inquiries = await q<{ status: string; n: number }>(`SELECT status, count(*)::int AS n FROM inquiries GROUP BY status`);
  return { byStatus, byBranch, byProduct, upcoming, inquiries };
}
