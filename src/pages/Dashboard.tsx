import { useState } from "react";
import {
  OCCASIONS, money, resetDemo, saveBranch, saveInquiry, saveProduct, seedDemoOrders, setOrderStatus, useStore,
  type Branch, type Inquiry, type OrderStatus, type Product,
} from "../lib/store";
import { photos, type PhotoKey } from "../assets/images";
import { CakeImg } from "../components/Cake";

const TABS = ["Orders", "Products", "Branches", "Inquiries", "Reports"] as const;
const STATUSES: OrderStatus[] = ["placed", "confirmed", "ready", "picked-up", "cancelled"];

export default function Dashboard() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Orders");
  const newInq = useStore((s) => s.inquiries.filter((i) => i.status === "new").length);
  return (
    <main className="bg-cream-deep px-4 pb-20 pt-[110px] md:px-8">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-heritage">Owner dashboard, demonstration</p>
            <h1 className="mt-1 text-4xl font-medium">Orders and catalog</h1>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-ghost !min-h-[44px]" onClick={seedDemoOrders}>Load labeled demo orders</button>
            <button className="btn !min-h-[44px] text-heritage" onClick={() => { if (confirm("Reset all demo data in this browser?")) resetDemo(); }}>Reset demo data</button>
          </div>
        </div>
        <p className="mt-3 max-w-[80ch] border-l-4 border-heritage bg-cream p-3 text-sm">
          Independent G. Studio concept. No sign-in is built into this demo, and all data lives in this browser's localStorage, not in a shared database. All orders and reports here are demonstration data and are not connected to Mer-Nel's.
        </p>
        <div role="tablist" aria-label="Dashboard sections" className="mt-6 flex flex-wrap gap-1 border-b-2 border-choc">
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-[44px] px-4 text-sm font-bold ${tab === t ? "bg-choc text-cream" : "hover:bg-cream"}`}>
              {t}{t === "Inquiries" && newInq > 0 ? ` (${newInq})` : ""}
            </button>
          ))}
        </div>
        <div className="mt-6" role="tabpanel">
          {tab === "Orders" && <Orders />}
          {tab === "Products" && <Products />}
          {tab === "Branches" && <Branches />}
          {tab === "Inquiries" && <Inquiries />}
          {tab === "Reports" && <Reports />}
        </div>
      </div>
    </main>
  );
}

function Orders() {
  const orders = useStore((s) => s.orders);
  const branches = useStore((s) => s.branches);
  const [f, setF] = useState("all");
  const list = orders.filter((o) => f === "all" || o.status === f);
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <label className="label !mb-0" htmlFor="of">Status</label>
        <select id="of" className="field !w-48" value={f} onChange={(e) => setF(e.target.value)}>
          <option value="all">All</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="text-sm">{list.length} orders</span>
      </div>
      {list.length === 0 ? (
        <p className="border-2 border-dashed border-choc/40 bg-cream p-8 text-center">No orders yet. Place one from the order page, or load labeled demo orders.</p>
      ) : (
        <div className="table-wrap bg-cream">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-choc text-cream"><tr>{["Reference", "Pickup", "Customer", "Items", "Total", "Status"].map((h) => <th key={h} className="px-3 py-2 font-bold">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.ref} className="border-b border-choc/15 align-top">
                  <td className="px-3 py-2 font-bold">{o.ref}{o.seeded && <span className="ml-1 text-[10px] uppercase text-heritage">demo data</span>}</td>
                  <td className="px-3 py-2">{branches.find((b) => b.id === o.branchId)?.name}<br />{o.pickupDate} {o.pickupTime}</td>
                  <td className="px-3 py-2">{o.name}<br /><span className="opacity-70">{o.contact}</span></td>
                  <td className="px-3 py-2">{o.lines.map((l, i) => <div key={i}>{l.qty} × {l.name} <span className="opacity-70">({l.variant})</span>{l.greeting && <em className="block text-xs">"{l.greeting}"</em>}</div>)}</td>
                  <td className="px-3 py-2 font-bold">{money(o.total)}</td>
                  <td className="px-3 py-2">
                    <label className="sr-only" htmlFor={`st-${o.ref}`}>Status for {o.ref}</label>
                    <select id={`st-${o.ref}`} className="field !min-h-[40px] !py-1" value={o.status} onChange={(e) => setOrderStatus(o.ref, e.target.value as OrderStatus)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Products() {
  const products = useStore((s) => s.products);
  const [editing, setEditing] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const blank: Product = { id: "", name: "", blurb: "", photo: "hero", occasions: ["Birthday"], variants: [{ id: "std", label: "Standard", price: 500 }], available: true };
  const [draft, setDraft] = useState<Product>(blank);

  function open(p: Product | null) {
    setMsg("");
    setEditing(p ? p.id : "__new");
    setDraft(p ? structuredClone(p) : { ...blank, id: `item-${Date.now().toString(36)}` });
  }
  function save() {
    // server-side style validation
    if (draft.name.trim().length < 3) return setMsg("Name needs at least 3 characters.");
    if (!draft.variants.length) return setMsg("Add at least one size.");
    if (draft.variants.some((v) => !v.label.trim() || !(v.price > 0) || v.price > 100000)) return setMsg("Each size needs a label and a price between ₱1 and ₱100,000.");
    if (!draft.occasions.length) return setMsg("Choose at least one occasion.");
    saveProduct({ ...draft, name: draft.name.trim(), blurb: draft.blurb.trim() });
    setEditing(null);
  }
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl">Products</h2><button className="btn btn-red !min-h-[40px]" onClick={() => open(null)}>Add product</button></div>
        <ul className="divide-y divide-choc/20 bg-cream">
          {products.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 p-3">
              <div className="flex min-w-0 items-center gap-3">
                <CakeImg id={p.id} size="small" alt="" className="h-16 w-16 shrink-0 object-contain" />
                <div className="min-w-0"><p className="truncate font-bold">{p.name}</p><p className="text-xs opacity-70">{p.variants.length} sizes · {p.available ? "Available" : "Unavailable"}</p></div>
              </div>
              <button className="btn !min-h-[40px] !px-3 text-sm" onClick={() => open(p)}>Edit</button>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:col-span-7">
        {editing ? (
          <form noValidate className="space-y-4 bg-cream p-5" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <h3 className="text-2xl">{editing === "__new" ? "New product" : "Edit product"}</h3>
            <div><label className="label" htmlFor="pe-n">Name</label><input id="pe-n" className="field" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="pe-b">Description</label><textarea id="pe-b" rows={3} className="field" value={draft.blurb} onChange={(e) => setDraft({ ...draft, blurb: e.target.value })} /></div>
            <div><label className="label" htmlFor="pe-p">Photograph</label>
              <select id="pe-p" className="field" value={draft.photo} onChange={(e) => setDraft({ ...draft, photo: e.target.value as PhotoKey })}>
                {(Object.keys(photos) as PhotoKey[]).filter((k) => k !== "landscape").map((k) => <option key={k} value={k}>{k}</option>)}
              </select></div>
            <fieldset><legend className="label">Occasions</legend>
              <div className="flex flex-wrap gap-2">{OCCASIONS.map((o) => (
                <label key={o} className="flex min-h-[40px] items-center gap-2 border-2 border-choc/30 px-3 text-sm"><input type="checkbox" className="accent-[#A9202C]" checked={draft.occasions.includes(o)} onChange={(e) => setDraft({ ...draft, occasions: e.target.checked ? [...draft.occasions, o] : draft.occasions.filter((x) => x !== o) })} />{o}</label>
              ))}</div></fieldset>
            <fieldset><legend className="label">Sizes and prices</legend>
              <div className="space-y-2">
                {draft.variants.map((v, i) => (
                  <div key={v.id} className="flex gap-2">
                    <input aria-label="Size label" className="field" value={v.label} onChange={(e) => setDraft({ ...draft, variants: draft.variants.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                    <input aria-label="Price" type="number" min={1} className="field !w-32" value={v.price} onChange={(e) => setDraft({ ...draft, variants: draft.variants.map((x, j) => (j === i ? { ...x, price: Number(e.target.value) } : x)) })} />
                    <button type="button" className="btn !min-h-[48px] !px-3" aria-label="Remove size" onClick={() => setDraft({ ...draft, variants: draft.variants.filter((_, j) => j !== i) })}>×</button>
                  </div>
                ))}
              </div>
              <button type="button" className="btn btn-ghost mt-2 !min-h-[40px] text-sm" onClick={() => setDraft({ ...draft, variants: [...draft.variants, { id: `v${Date.now().toString(36)}`, label: "New size", price: 500 }] })}>Add size</button>
            </fieldset>
            <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-[#A9202C]" checked={draft.available} onChange={(e) => setDraft({ ...draft, available: e.target.checked })} /> Available for ordering</label>
            {msg && <p role="alert" className="border-l-4 border-heritage bg-cream-deep p-3 text-sm font-bold">{msg}</p>}
            <div className="flex gap-3"><button className="btn btn-red">Save product</button><button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button></div>
          </form>
        ) : <p className="bg-cream p-8 text-center">Select a product to edit its sizes, prices and availability.</p>}
      </div>
    </div>
  );
}

function Branches() {
  const branches = useStore((s) => s.branches);
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {branches.map((b) => <BranchCard key={b.id} b={b} />)}
    </div>
  );
}
function BranchCard({ b }: { b: Branch }) {
  const [d, setD] = useState(b);
  const [msg, setMsg] = useState("");
  return (
    <form className="space-y-3 bg-cream p-5" onSubmit={(e) => {
      e.preventDefault();
      if (!(d.dailyCapacity >= 0 && d.dailyCapacity <= 100) || !(d.slotCapacity >= 0 && d.slotCapacity <= 20)) return setMsg("Daily capacity is 0 to 100 and slot capacity is 0 to 20.");
      saveBranch({ ...d, note: d.note.slice(0, 200) });
      setMsg("Saved.");
    }}>
      <h2 className="text-2xl">{b.name}</h2>
      <p className="text-sm opacity-75">{b.address}</p>
      <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-[#A9202C]" checked={d.active} onChange={(e) => setD({ ...d, active: e.target.checked })} /> Taking pickup orders</label>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor={`dc-${b.id}`}>Per day</label><input id={`dc-${b.id}`} type="number" className="field" value={d.dailyCapacity} onChange={(e) => setD({ ...d, dailyCapacity: Number(e.target.value) })} /></div>
        <div><label className="label" htmlFor={`sc-${b.id}`}>Per hour</label><input id={`sc-${b.id}`} type="number" className="field" value={d.slotCapacity} onChange={(e) => setD({ ...d, slotCapacity: Number(e.target.value) })} /></div>
      </div>
      <div><label className="label" htmlFor={`n-${b.id}`}>Capacity note</label><textarea id={`n-${b.id}`} rows={2} className="field" value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} /></div>
      {msg && <p role="status" className="text-sm font-bold">{msg}</p>}
      <button className="btn btn-red !min-h-[44px]">Save branch</button>
    </form>
  );
}

function Inquiries() {
  const list = useStore((s) => s.inquiries);
  if (!list.length) return <p className="border-2 border-dashed border-choc/40 bg-cream p-8 text-center">The inbox is empty. Inquiries sent from the Inquiry page appear here.</p>;
  return <ul className="space-y-4">{list.map((i) => <InquiryItem key={i.ref} i={i} />)}</ul>;
}
function InquiryItem({ i }: { i: Inquiry }) {
  const [reply, setReply] = useState(i.reply);
  return (
    <li className="bg-cream p-5">
      <div className="flex flex-wrap justify-between gap-2"><p className="font-bold">{i.ref} · {i.name} <span className="font-normal opacity-70">({i.contact})</span></p><span className="eyebrow text-heritage">{i.status}</span></div>
      {i.orderRef && <p className="text-sm">Order: {i.orderRef}</p>}
      <p className="mt-2">{i.message}</p>
      <label className="label mt-4" htmlFor={`r-${i.ref}`}>Reply (stored in this demo only)</label>
      <textarea id={`r-${i.ref}`} rows={2} className="field" value={reply} onChange={(e) => setReply(e.target.value)} />
      <div className="mt-3 flex gap-2">
        <button className="btn btn-red !min-h-[44px]" disabled={reply.trim().length < 2} onClick={() => saveInquiry({ ...i, reply: reply.trim(), status: "answered" })}>Save reply</button>
        <button className="btn btn-ghost !min-h-[44px]" onClick={() => saveInquiry({ ...i, status: "closed" })}>Close</button>
      </div>
    </li>
  );
}

function Reports() {
  const orders = useStore((s) => s.orders);
  const branches = useStore((s) => s.branches);
  const live = orders.filter((o) => o.status !== "cancelled");
  const revenue = live.reduce((t, o) => t + o.total, 0);
  const byBranch = branches.map((b) => ({ name: b.name, n: live.filter((o) => o.branchId === b.id).length }));
  const prod: Record<string, number> = {};
  live.forEach((o) => o.lines.forEach((l) => (prod[l.name] = (prod[l.name] || 0) + l.qty)));
  const top = Object.entries(prod).sort((a, b) => b[1] - a[1]);
  const maxN = Math.max(1, ...byBranch.map((x) => x.n));
  const maxP = Math.max(1, ...top.map((x) => x[1]));
  if (!orders.length) return <p className="border-2 border-dashed border-choc/40 bg-cream p-8 text-center">No data yet. Load labeled demo orders to see the reports.</p>;
  return (
    <div className="space-y-6">
      <p className="text-sm font-bold text-heritage">All figures below come from demonstration orders in this browser.</p>
      <div className="grid gap-4 sm:grid-cols-4">
        {[["Orders", String(orders.length)], ["Active orders", String(live.length)], ["Demo revenue", money(revenue)], ["Average order", live.length ? money(Math.round(revenue / live.length)) : "₱0"]].map(([k, v]) => (
          <div key={k} className="bg-cream p-5"><p className="eyebrow opacity-70">{k}</p><p className="mt-1 font-display text-3xl">{v}</p></div>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-cream p-5"><h2 className="mb-3 text-xl">Orders by branch</h2>
          {byBranch.map((b) => <Bar key={b.name} label={b.name} n={b.n} max={maxN} />)}</div>
        <div className="bg-cream p-5"><h2 className="mb-3 text-xl">Cakes ordered</h2>
          {top.map(([k, n]) => <Bar key={k} label={k} n={n} max={maxP} />)}</div>
      </div>
    </div>
  );
}
function Bar({ label, n, max }: { label: string; n: number; max: number }) {
  return (
    <div className="mb-2 text-sm">
      <div className="flex justify-between"><span>{label}</span><span className="font-bold">{n}</span></div>
      <div className="h-2.5 bg-cream-deep"><div className="h-full bg-heritage" style={{ width: `${(n / max) * 100}%` }} /></div>
    </div>
  );
}
