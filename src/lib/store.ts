// Demonstration data layer.
// IMPORTANT: this build runs as a static site, so data is kept in this browser's localStorage.
// It is NOT a shared PostgreSQL database. The `api` functions below mirror the validation a
// server route would perform, so they can be moved behind Next.js route handlers + Neon later.
import { useSyncExternalStore } from "react";
import type { PhotoKey } from "../assets/images";

export interface Variant {
  id: string;
  label: string;
  price: number;
}
export interface Product {
  id: string;
  name: string;
  blurb: string;
  photo: PhotoKey;
  occasions: string[];
  variants: Variant[];
  available: boolean;
}
export interface Branch {
  id: string;
  name: string;
  address: string;
  active: boolean;
  dailyCapacity: number;
  slotCapacity: number;
  note: string;
}
export interface CartLine {
  lineId: string;
  productId: string;
  variantId: string;
  qty: number;
  occasion: string;
  greeting: string;
}
export type OrderStatus = "placed" | "confirmed" | "ready" | "picked-up" | "cancelled";
export interface OrderLine {
  name: string;
  variant: string;
  qty: number;
  unit: number;
  occasion: string;
  greeting: string;
}
export interface Order {
  ref: string;
  createdAt: string;
  lines: OrderLine[];
  total: number;
  branchId: string;
  pickupDate: string;
  pickupTime: string;
  name: string;
  contact: string;
  status: OrderStatus;
  demo: true;
  seeded?: boolean;
}
export interface Inquiry {
  ref: string;
  createdAt: string;
  name: string;
  contact: string;
  message: string;
  orderRef: string;
  status: "new" | "answered" | "closed";
  reply: string;
}
export interface PickupDraft {
  branchId: string;
  date: string;
  time: string;
}
interface State {
  products: Product[];
  branches: Branch[];
  cart: CartLine[];
  orders: Order[];
  inquiries: Inquiry[];
  pickup: PickupDraft;
}

export const OCCASIONS = ["Birthday", "Graduation", "Family gathering", "Gift", "Pasalubong"];
export const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
export const GREETING_MAX = 40;

const seedProducts: Product[] = [
  {
    id: "yema-roll",
    name: "Yema Roll",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "yemaRoll",
    occasions: ["Pasalubong", "Gift"],
    variants: [
      { id: "full", label: "Full roll with Yema Filling", price: 650 },
      { id: "half", label: "Half roll with Yema Filling", price: 440 }
    ],
    available: true,
  },
  {
    id: "heart-classic",
    name: "Heart Classic",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "heartClassic",
    occasions: ["Birthday", "Gift"],
    variants: [
      { id: "small", label: "Small Heart Classic, 4 inch", price: 410 },
      { id: "medium", label: "Medium Heart Classic, 6 inch", price: 490 }
    ],
    available: true,
  },
  {
    id: "heart-choco-delight",
    name: "Heart Choco Delight",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "heartChoco",
    occasions: ["Birthday", "Gift", "Family gathering"],
    variants: [
      { id: "8in", label: "Heart Choco Delight, 8 inch", price: 760 }
    ],
    available: true,
  },
  {
    id: "round-choco-yema",
    name: "Round Choco with Yema",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "roundYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [
      { id: "8in", label: "Round Choco with Yema, 8 inch", price: 780 }
    ],
    available: true,
  },
  {
    id: "round-choco-classic",
    name: "Round Choco Classic",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "roundClassic",
    occasions: ["Birthday", "Family gathering"],
    variants: [
      { id: "8in", label: "Round Choco Classic, 8 inch", price: 630 }
    ],
    available: true,
  },
  {
    id: "rectangle-choco-classic",
    name: "Rectangle Choco Classic",
    blurb: "Size and price shown in the supplied Mer-Nel's Facebook menu reference; confirm current availability before checkout.",
    photo: "rectangleChoco",
    occasions: ["Birthday", "Family gathering"],
    variants: [
      { id: "9x13", label: "Rectangle Choco Classic, 9 x 13 inch", price: 1100 }
    ],
    available: true,
  },
  {
    id: "blitz-torte",
    name: "Blitz Torte",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "blitzTorte",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "choco-caramel",
    name: "Choco Caramel",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "chocoCaramel",
    occasions: ["Birthday", "Gift"],
    variants: [],
    available: true,
  },
  {
    id: "black-forest",
    name: "Black Forest",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "blackForest",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "choco-strawberry-cream",
    name: "Choco Strawberry Cream",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "chocoStrawberry",
    occasions: ["Birthday", "Gift"],
    variants: [],
    available: true,
  },
  {
    id: "lavender-ube",
    name: "Lavender Ube",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "lavenderUbe",
    occasions: ["Birthday", "Gift"],
    variants: [],
    available: true,
  },
  {
    id: "strawberry-gateau",
    name: "Strawberry Gateau",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "strawberryGateau",
    occasions: ["Birthday", "Gift"],
    variants: [],
    available: true,
  },
  {
    id: "choco-rhum-balls",
    name: "Choco Rhum Balls",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "chocoRhumBalls",
    occasions: ["Gift", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "mocha-mucho",
    name: "Mocha Mucho",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "mochaMucho",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "yema-creme",
    name: "Yema Creme",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "yemaCreme",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "mango-yema",
    name: "Mango Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "mangoYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "strawberry-yema",
    name: "Strawberry Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "strawberryYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "ube-yema",
    name: "Ube Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "ubeYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "pandan-yema",
    name: "Pandan Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "pandanYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "mocha-yema",
    name: "Mocha Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "mochaYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
  {
    id: "vanilla-yema",
    name: "Vanilla Yema",
    blurb: "Product photo/name from the supplied Mer-Nel's Facebook menu references. Ask the bakery to confirm current size, price and availability.",
    photo: "vanillaYema",
    occasions: ["Birthday", "Family gathering"],
    variants: [],
    available: true,
  },
];

const seedBranches: Branch[] = [
  {
    id: "los-banos",
    name: "Los Baños",
    address: "The Grove Ave., Los Baños, Laguna (founding address per HICAPS, to be confirmed)",
    active: true,
    dailyCapacity: 12,
    slotCapacity: 3,
    note: "Demo capacity. Not a real production limit.",
  },
  {
    id: "canlubang",
    name: "iMall Canlubang",
    address: "Listed on foodpanda, address to be confirmed",
    active: true,
    dailyCapacity: 8,
    slotCapacity: 2,
    note: "Demo capacity. Not a real production limit.",
  },
  {
    id: "lipa",
    name: "Lipa",
    address: "Listed on foodpanda, address to be confirmed",
    active: false,
    dailyCapacity: 8,
    slotCapacity: 2,
    note: "Switched off in the demo until the branch is confirmed.",
  },
];

const KEY = "mernels-gstudio-catalog-v2";

function today(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function initial(): State {
  return {
    products: seedProducts,
    branches: seedBranches,
    cart: [],
    orders: [],
    inquiries: [],
    pickup: { branchId: "los-banos", date: today(2), time: "10:00" },
  };
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial(), ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return initial();
}

let state: State = load();
const listeners = new Set<() => void>();

function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}
export function update(fn: (s: State) => State) {
  commit(fn(state));
}
export function getState() {
  return state;
}
export function useStore<T>(selector: (s: State) => T): T {
  const snap = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
  return selector(snap);
}

export const money = (n: number) => `₱${n.toLocaleString("en-PH")}`;
export const todayISO = today;

export function lineTotal(products: Product[], l: CartLine) {
  const p = products.find((x) => x.id === l.productId);
  const v = p?.variants.find((x) => x.id === l.variantId);
  return v ? v.price * l.qty : 0;
}
export function cartTotal(s: State) {
  return s.cart.reduce((sum, l) => sum + lineTotal(s.products, l), 0);
}
export function cleanGreeting(g: string) {
  return g.replace(/[<>]/g, "").replace(/\s+/g, " ").slice(0, GREETING_MAX);
}

export function addToCart(l: Omit<CartLine, "lineId">) {
  update((s) => {
    const greeting = cleanGreeting(l.greeting);
    const existing = s.cart.find(
      (c) => c.productId === l.productId && c.variantId === l.variantId && c.occasion === l.occasion && c.greeting === greeting,
    );
    const cart = existing
      ? s.cart.map((c) => (c === existing ? { ...c, qty: Math.min(10, c.qty + l.qty) } : c))
      : [...s.cart, { ...l, greeting, lineId: Math.random().toString(36).slice(2, 9) }];
    return { ...s, cart };
  });
}
export function setQty(lineId: string, qty: number) {
  update((s) => ({
    ...s,
    cart: qty <= 0 ? s.cart.filter((c) => c.lineId !== lineId) : s.cart.map((c) => (c.lineId === lineId ? { ...c, qty: Math.min(10, qty) } : c)),
  }));
}
export function setPickup(p: Partial<PickupDraft>) {
  update((s) => ({ ...s, pickup: { ...s.pickup, ...p } }));
}

/* ---------- availability (server-side rules, run in-browser for the demo) ---------- */
export function availability(s: State, branchId: string, date: string) {
  const branch = s.branches.find((b) => b.id === branchId);
  const active = s.orders.filter((o) => o.branchId === branchId && o.pickupDate === date && o.status !== "cancelled");
  const dayLeft = branch ? Math.max(0, branch.dailyCapacity - active.length) : 0;
  const slots = TIME_SLOTS.map((t) => {
    const used = active.filter((o) => o.pickupTime === t).length;
    const left = branch ? Math.max(0, Math.min(branch.slotCapacity - used, dayLeft)) : 0;
    return { time: t, left };
  });
  return { dayLeft, slots, branch };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ref = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

export interface OrderInput {
  lines: { productId: string; variantId: string; qty: number; occasion: string; greeting: string }[];
  branchId: string;
  pickupDate: string;
  pickupTime: string;
  name: string;
  contact: string;
}
export type ApiResult<T> = { ok: true; data: T } | { ok: false; errors: string[] };

export const api = {
  async placeOrder(input: OrderInput): Promise<ApiResult<Order>> {
    await wait(600);
    const s = state;
    const errors: string[] = [];
    if (!input.lines.length) errors.push("Your order is empty.");
    if (input.name.trim().length < 2) errors.push("Enter the name for pickup.");
    const digits = input.contact.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 13) errors.push("Enter a contact number with 7 to 13 digits.");
    const branch = s.branches.find((b) => b.id === input.branchId);
    if (!branch || !branch.active) errors.push("Choose an active pickup branch.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.pickupDate) || input.pickupDate < today(1)) errors.push("Pickup must be tomorrow or later.");
    else if (input.pickupDate > today(45)) errors.push("Pickup is limited to the next 45 days in this demo.");
    if (!TIME_SLOTS.includes(input.pickupTime)) errors.push("Choose a pickup time.");
    const lines: OrderLine[] = [];
    for (const l of input.lines) {
      const p = s.products.find((x) => x.id === l.productId);
      const v = p?.variants.find((x) => x.id === l.variantId);
      if (!p || !v) {
        errors.push("An item in your order no longer exists.");
        continue;
      }
      if (!p.available) errors.push(`${p.name} is not available right now.`);
      if (!Number.isInteger(l.qty) || l.qty < 1 || l.qty > 10) errors.push("Quantity must be 1 to 10.");
      lines.push({ name: p.name, variant: v.label, qty: l.qty, unit: v.price, occasion: l.occasion, greeting: cleanGreeting(l.greeting) });
    }
    if (!errors.length) {
      const a = availability(s, input.branchId, input.pickupDate);
      const slot = a.slots.find((x) => x.time === input.pickupTime);
      if (!slot || slot.left < 1) errors.push("That pickup time is full. Pick another time or date.");
    }
    if (errors.length) return { ok: false, errors: [...new Set(errors)] };
    const order: Order = {
      ref: ref("MN"),
      createdAt: new Date().toISOString(),
      lines,
      total: lines.reduce((t, l) => t + l.unit * l.qty, 0),
      branchId: input.branchId,
      pickupDate: input.pickupDate,
      pickupTime: input.pickupTime,
      name: input.name.trim().slice(0, 60),
      contact: input.contact.trim().slice(0, 30),
      status: "placed",
      demo: true,
    };
    update((st) => ({ ...st, orders: [order, ...st.orders], cart: [] }));
    return { ok: true, data: order };
  },
  async track(reference: string, contact: string): Promise<ApiResult<Order>> {
    await wait(400);
    const o = state.orders.find((x) => x.ref.toLowerCase() === reference.trim().toLowerCase());
    const digits = contact.replace(/\D/g, "");
    if (!o || !digits || !o.contact.replace(/\D/g, "").endsWith(digits.slice(-4))) {
      return { ok: false, errors: ["No demo order matches that reference and contact number in this browser."] };
    }
    return { ok: true, data: o };
  },
  async sendInquiry(input: { name: string; contact: string; message: string; orderRef: string }): Promise<ApiResult<Inquiry>> {
    await wait(500);
    const errors: string[] = [];
    if (input.name.trim().length < 2) errors.push("Enter your name.");
    if (input.contact.trim().length < 5) errors.push("Enter an email or phone number.");
    if (input.message.trim().length < 10) errors.push("Write at least 10 characters.");
    if (input.message.length > 600) errors.push("Keep the message under 600 characters.");
    if (input.orderRef.trim() && !state.orders.some((o) => o.ref.toLowerCase() === input.orderRef.trim().toLowerCase()))
      errors.push("That order reference was not found in this browser's demo orders.");
    if (errors.length) return { ok: false, errors };
    const inq: Inquiry = {
      ref: ref("IQ"),
      createdAt: new Date().toISOString(),
      name: input.name.trim().slice(0, 60),
      contact: input.contact.trim().slice(0, 60),
      message: input.message.trim().replace(/[<>]/g, ""),
      orderRef: input.orderRef.trim().toUpperCase(),
      status: "new",
      reply: "",
    };
    update((s) => ({ ...s, inquiries: [inq, ...s.inquiries] }));
    return { ok: true, data: inq };
  },
};

/* ---------- dashboard mutations ---------- */
export function setOrderStatus(refId: string, status: OrderStatus) {
  update((s) => ({ ...s, orders: s.orders.map((o) => (o.ref === refId ? { ...o, status } : o)) }));
}
export function saveProduct(p: Product) {
  update((s) => ({ ...s, products: s.products.some((x) => x.id === p.id) ? s.products.map((x) => (x.id === p.id ? p : x)) : [...s.products, p] }));
}
export function saveBranch(b: Branch) {
  update((s) => ({ ...s, branches: s.branches.map((x) => (x.id === b.id ? b : x)) }));
}
export function saveInquiry(i: Inquiry) {
  update((s) => ({ ...s, inquiries: s.inquiries.map((x) => (x.ref === i.ref ? i : x)) }));
}
export function seedDemoOrders() {
  update((s) => {
    const names = ["Demo Customer A", "Demo Customer B", "Demo Customer C", "Demo Customer D", "Demo Customer E", "Demo Customer F"];
    const statuses: OrderStatus[] = ["placed", "confirmed", "ready", "picked-up", "confirmed", "cancelled"];
    const seeded: Order[] = names.map((name, i) => {
      const p = s.products[i % s.products.length];
      const v = p.variants[i % p.variants.length];
      const b = s.branches.filter((x) => x.active)[i % 2];
      return {
        ref: `DEMO-${100 + i}`,
        createdAt: new Date(Date.now() - i * 86400000).toISOString(),
        lines: [{ name: p.name, variant: v.label, qty: 1 + (i % 2), unit: v.price, occasion: p.occasions[0], greeting: "" }],
        total: v.price * (1 + (i % 2)),
        branchId: b.id,
        pickupDate: today(1 + i),
        pickupTime: TIME_SLOTS[(i * 2) % TIME_SLOTS.length],
        name,
        contact: "0000000000",
        status: statuses[i],
        demo: true,
        seeded: true,
      };
    });
    return { ...s, orders: [...seeded, ...s.orders.filter((o) => !o.seeded)] };
  });
}
export function resetDemo() {
  commit(initial());
}
