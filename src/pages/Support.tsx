import { useState } from "react";
import { Link } from "react-router-dom";
import { Concept } from "../components/ui";
import { api, money, useStore, type Inquiry as InquiryT, type Order, type OrderStatus } from "../lib/store";

const STEPS: OrderStatus[] = ["placed", "confirmed", "ready", "picked-up"];

export function Track() {
  const branches = useStore((s) => s.branches);
  const [ref, setRef] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const live = useStore((s) => (order ? s.orders.find((o) => o.ref === order.ref) ?? order : null));

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setOrder(null);
    const r = await api.track(ref, contact);
    setBusy(false);
    if (r.ok) setOrder(r.data);
    else setErr(r.errors[0]);
  }
  const idx = live ? STEPS.indexOf(live.status) : -1;
  return (
    <main className="px-5 pb-24 pt-[130px] md:px-[4vw]">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow text-heritage">Track</p>
        <h1 className="mt-2 text-[clamp(2.4rem,4vw,4rem)] font-medium">Find a demonstration order</h1>
        <p className="mt-4">Enter the reference you received and the last digits of the mobile number used.</p>
        <form onSubmit={go} className="mt-8 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div><label className="label" htmlFor="t-ref">Reference</label><input id="t-ref" className="field" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="MN-XXXXXX" /></div>
          <div><label className="label" htmlFor="t-c">Mobile number</label><input id="t-c" className="field" inputMode="tel" value={contact} onChange={(e) => setContact(e.target.value)} /></div>
          <button className="btn btn-red" disabled={busy || !ref || !contact}>{busy ? "Searching..." : "Track"}</button>
        </form>
        <div aria-live="polite" className="mt-8">
          {err && <p role="alert" className="border-l-4 border-heritage bg-cream-deep p-4">{err}</p>}
          {live && (
            <div className="border-2 border-choc p-6">
              <p className="eyebrow text-heritage">Demonstration order</p>
              <h2 className="mt-1 text-3xl">{live.ref}</h2>
              {live.status === "cancelled" ? (
                <p className="mt-4 font-bold text-heritage">This order was cancelled.</p>
              ) : (
                <ol className="mt-5 grid grid-cols-4 gap-2 text-center text-xs font-bold uppercase tracking-wider">
                  {STEPS.map((st, i) => (
                    <li key={st} className={`border-t-4 pt-2 ${i <= idx ? "border-heritage text-heritage" : "border-choc/20 opacity-60"}`}>{st.replace("-", " ")}</li>
                  ))}
                </ol>
              )}
              <p className="mt-5">Pickup: {branches.find((b) => b.id === live.branchId)?.name}, {live.pickupDate} at {live.pickupTime}</p>
              <ul className="mt-2 text-sm">{live.lines.map((l, i) => <li key={i}>{l.qty} × {l.name}, {l.variant}</li>)}</ul>
              <p className="mt-3 font-display text-2xl">{money(live.total)} <span className="font-body text-xs uppercase tracking-wider opacity-60">demo price</span></p>
            </div>
          )}
        </div>
        <Concept className="mt-8 opacity-80" />
        <p className="mt-4 text-sm">Questions about an order? <Link to="/inquiry" className="font-bold underline">Send an inquiry</Link>.</p>
      </div>
    </main>
  );
}

export function Inquiry() {
  const [f, setF] = useState({ name: "", contact: "", message: "", orderRef: "" });
  const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState<string[]>([]);
  const [sent, setSent] = useState<InquiryT | null>(null);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrs([]);
    const r = await api.sendInquiry(f);
    setBusy(false);
    if (r.ok) setSent(r.data);
    else setErrs(r.errors);
  }
  return (
    <main className="px-5 pb-24 pt-[130px] md:px-[4vw]">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow text-heritage">Inquiry</p>
        <h1 className="mt-2 text-[clamp(2.4rem,4vw,4rem)] font-medium">Ask about an order</h1>
        {sent ? (
          <div role="status" className="mt-8 border-2 border-choc p-6">
            <p className="font-display text-2xl">Inquiry {sent.ref} saved.</p>
            <p className="mt-3">It was stored in this browser's demo inbox. It was not sent to Mer-Nel's. The owner dashboard demo can read and answer it.</p>
            <div className="mt-5 flex gap-3"><Link to="/dashboard" className="btn btn-red">Open the dashboard demo</Link><button className="btn btn-ghost" onClick={() => { setSent(null); setF({ name: "", contact: "", message: "", orderRef: "" }); }}>Write another</button></div>
          </div>
        ) : (
          <form onSubmit={go} className="mt-8 space-y-5" noValidate>
            <div><label className="label" htmlFor="i-n">Name</label><input id="i-n" className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="i-c">Email or mobile number</label><input id="i-c" className="field" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} /></div>
            <div><label className="label" htmlFor="i-r">Order reference (optional)</label><input id="i-r" className="field" value={f.orderRef} onChange={(e) => setF({ ...f, orderRef: e.target.value })} placeholder="MN-XXXXXX" /></div>
            <div><label className="label" htmlFor="i-m">Message</label><textarea id="i-m" rows={5} maxLength={600} className="field" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /><p className="mt-1 text-xs opacity-70">{f.message.length}/600</p></div>
            {errs.length > 0 && <div role="alert" className="border-l-4 border-heritage bg-cream-deep p-4"><ul className="list-disc pl-5">{errs.map((e) => <li key={e}>{e}</li>)}</ul></div>}
            <button className="btn btn-red" disabled={busy}>{busy ? "Saving..." : "Save demonstration inquiry"}</button>
          </form>
        )}
        <Concept className="mt-8 opacity-80" />
      </div>
    </main>
  );
}
