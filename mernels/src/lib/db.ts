import "server-only";

/**
 * PostgreSQL access.
 *
 * - DATABASE_URL set  -> Neon serverless Postgres (shared, production-shaped).
 * - DATABASE_URL unset -> PGlite, a real PostgreSQL engine compiled to WASM,
 *   persisted to ./.data/pglite on a developer machine. On a serverless host
 *   without DATABASE_URL it falls back to in-memory storage; `dbMode()` reports
 *   this so the UI can disclose it.
 *
 * Both paths run the same SQL. Nothing here is localStorage.
 */

type Row = Record<string, unknown>;
type Runner = <T extends Row = Row>(text: string, params?: unknown[]) => Promise<T[]>;

type DbState = { run: Runner; ready: Promise<void>; mode: "neon" | "pglite-file" | "pglite-memory" };

const g = globalThis as unknown as { __mernelsDb?: DbState };

function create(): DbState {
  const url = process.env.DATABASE_URL;
  if (url) {
    let sqlP: Promise<{ query: (t: string, p?: unknown[]) => Promise<unknown> }> | null = null;
    const get = () =>
      (sqlP ??= import("@neondatabase/serverless").then((m) => m.neon(url) as unknown as { query: (t: string, p?: unknown[]) => Promise<unknown> }));
    const run: Runner = async (text, params = []) => {
      const sql = await get();
      return (await sql.query(text, params)) as never;
    };
    const state: DbState = { run, mode: "neon", ready: Promise.resolve() };
    state.ready = migrate(run);
    return state;
  }

  const serverless = !!process.env.VERCEL;
  const dir = serverless ? "memory://" : `${process.cwd()}/.data/pglite`;
  let pgP: Promise<{ query: (t: string, p?: unknown[]) => Promise<{ rows: unknown[] }> }> | null = null;
  const get = () =>
    (pgP ??= import("@electric-sql/pglite").then(async (m) => {
      if (!serverless) (await import("node:fs")).mkdirSync(dir, { recursive: true });
      const db = new m.PGlite(dir);
      await db.waitReady;
      return db;
    }));
  // PGlite is single-connection; serialise queries so transactions do not interleave.
  let chain: Promise<unknown> = Promise.resolve();
  const run: Runner = (text, params = []) => {
    const next = chain.then(async () => {
      const db = await get();
      const r = await db.query(text, params);
      return r.rows as never;
    });
    chain = next.catch(() => undefined);
    return next;
  };
  const state: DbState = { run, mode: serverless ? "pglite-memory" : "pglite-file", ready: Promise.resolve() };
  state.ready = migrate(run);
  return state;
}

function state() {
  return (g.__mernelsDb ??= create());
}

export async function q<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const s = state();
  try {
    await s.ready;
  } catch (e) {
    g.__mernelsDb = undefined; // allow a clean retry on the next request
    throw e;
  }
  return s.run<T>(text, params);
}

export async function q1<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

export function dbMode() {
  return state().mode;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS branches (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    town TEXT NOT NULL,
    address_note TEXT NOT NULL DEFAULT '',
    is_open BOOLEAN NOT NULL DEFAULT TRUE,
    slot_capacity INTEGER NOT NULL DEFAULT 6 CHECK (slot_capacity >= 0),
    closed_dates TEXT[] NOT NULL DEFAULT '{}',
    capacity_note TEXT NOT NULL DEFAULT '',
    sort INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    occasions TEXT[] NOT NULL DEFAULT '{}',
    description TEXT NOT NULL DEFAULT '',
    asset_id TEXT NOT NULL,
    allows_greeting BOOLEAN NOT NULL DEFAULT TRUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    sort INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS variants (
    id SERIAL PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    sort INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    ref TEXT UNIQUE NOT NULL,
    branch_id TEXT NOT NULL REFERENCES branches(id),
    pickup_date DATE NOT NULL,
    pickup_slot TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'received',
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    subtotal_cents INTEGER NOT NULL,
    greeting_cents INTEGER NOT NULL,
    total_cents INTEGER NOT NULL,
    demo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    variant_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    variant_label TEXT NOT NULL,
    unit_cents INTEGER NOT NULL,
    qty INTEGER NOT NULL CHECK (qty > 0),
    occasion TEXT NOT NULL DEFAULT '',
    greeting TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS order_events (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS inquiries (
    id SERIAL PRIMARY KEY,
    ref TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    branch_id TEXT,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    reply_note TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
];

async function migrate(run: Runner) {
  for (const stmt of SCHEMA) await run(stmt);
  const [{ n }] = await run<{ n: number }>(`SELECT count(*)::int AS n FROM branches`);
  if (n > 0) return;
  const { seedBranches, seedProducts } = await import("./seed");
  for (const b of seedBranches) {
    await run(
      `INSERT INTO branches (id,name,town,address_note,slot_capacity,capacity_note,sort) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [b.id, b.name, b.town, b.addressNote, b.slotCapacity, b.capacityNote, b.sort],
    );
  }
  for (const p of seedProducts) {
    await run(
      `INSERT INTO products (id,name,category,occasions,description,asset_id,allows_greeting,sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [p.id, p.name, p.category, p.occasions, p.description, p.assetId, p.allowsGreeting, p.sort],
    );
    let i = 0;
    for (const v of p.variants) {
      await run(`INSERT INTO variants (product_id,label,price_cents,sort) VALUES ($1,$2,$3,$4)`, [p.id, v.label, v.priceCents, i++]);
    }
  }
}
