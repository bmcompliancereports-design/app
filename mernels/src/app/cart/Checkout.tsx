"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart";
import { Photo } from "@/components/Photo";
import { AvailabilityChecker, type BranchLite } from "@/components/AvailabilityChecker";
import { OrderDisclosure } from "@/components/Disclosure";
import { peso } from "@/lib/money";
import { OCCASIONS } from "@/lib/seed";

type Quote = { subtotalCents: number; greetingCents: number; totalCents: number; cakes: number };
type QState = { kind: "idle" | "loading" } | { kind: "ok"; quote: Quote } | { kind: "error"; reason: string };

export function Checkout({ branches, minDate, maxDate }: { branches: BranchLite[]; minDate: string; maxDate: string }) {
  const cart = useCart();
  const router = useRouter();
  const [qs, setQs] = useState<QState>({ kind: "idle" });
  const [pickup, setPickup] = useState<{ branch: string; date: string; slot: string; remaining?: number }>({ branch: "", date: minDate, slot: "" });
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "" });
  const [submit, setSubmit] = useState<{ busy: boolean; error?: string; field?: string }>({ busy: false });

  const lines = cart.items.map((i) => ({ productId: i.productId, variantId: i.variantId, qty: i.qty, occasion: i.occasion, greeting: i.greeting }));
  const linesKey = JSON.stringify(lines);

  useEffect(() => {
    if (!cart.ready || cart.items.length === 0) return;
    const ctl = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading state for a network request
    setQs({ kind: "loading" });
    fetch("/api/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lines }), signal: ctl.signal })
      .then((r) => r.json())
      .then((d) => setQs(d.ok ? { kind: "ok", quote: d.quote } : { kind: "error", reason: d.reason }))
      .catch((e) => e.name !== "AbortError" && setQs({ kind: "error", reason: "Totals could not be calculated. Try again." }));
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linesKey, cart.ready]);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!pickup.slot) return setSubmit({ busy: false, error: "Choose a pickup time.", field: "slot" });
    setSubmit({ busy: true });
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines, branchId: pickup.branch, date: pickup.date, slot: pickup.slot, ...form }),
      });
      const d = await r.json();
      if (!d.ok) return setSubmit({ busy: false, error: d.reason, field: d.field });
      cart.clear();
      router.push(`/track?ref=${encodeURIComponent(d.ref)}&new=1`);
    } catch {
      setSubmit({ busy: false, error: "The order could not be sent. Check your connection and try again." });
    }
  }

  if (!cart.ready) return <p className="py-20 text-choc/70" aria-busy="true">Loading your cart…</p>;

  if (cart.items.length === 0)
    return (
      <div className="py-16">
        <h1 className="display h-lg text-choc">Your cart is empty.</h1>
        <p className="mt-3 text-choc/75">Choose a cake, then come back to pick a branch and pickup time.</p>
        <Link href="/shop" className="btn btn-red mt-8">Browse cakes</Link>
      </div>
    );

  const tooMany = pickup.remaining !== undefined && qs.kind === "ok" && qs.quote.cakes > pickup.remaining;

  return (
    <div className="grid gap-12 md:grid-cols-12">
      <section aria-labelledby="cart-title" className="md:col-span-6">
        <h1 id="cart-title" className="display h-lg text-choc">Your cart</h1>
        <ul className="mt-8 divide-y divide-choc/15 border-y border-choc/15">
          {cart.items.map((i) => (
            <li key={i.key} className="grid grid-cols-[72px_1fr_auto] gap-4 py-5">
              <div className="relative h-[72px] w-[72px] overflow-hidden rounded">
                <Photo id={i.assetId} sizes="72px" compact className="!p-1 !text-[0px]" />
              </div>
              <div>
                <p className="font-bold text-choc">{i.productName}</p>
                <p className="text-[0.875rem] text-choc/70">
                  {i.variantLabel}{i.occasion ? ` · ${OCCASIONS[i.occasion] ?? i.occasion}` : ""}
                </p>
                {i.greeting && <p className="mt-1 text-[0.875rem] italic text-choc/80">Greeting: “{i.greeting}”</p>}
                <div className="mt-3 flex items-center gap-3">
                  <label className="sr-only" htmlFor={`qty-${i.key}`}>Quantity for {i.productName}</label>
                  <select id={`qty-${i.key}`} className="input !min-h-9 !w-20 !py-1" value={i.qty} onChange={(e) => cart.setQty(i.key, Number(e.target.value))}>
                    {Array.from({ length: 10 }, (_, n) => n + 1).map((n) => <option key={n}>{n}</option>)}
                  </select>
                  <button type="button" className="text-[0.875rem] font-semibold text-red underline underline-offset-4" onClick={() => cart.remove(i.key)}>
                    Remove
                  </button>
                </div>
              </div>
              <p className="text-right tabular-nums text-choc">{peso(i.unitCents * i.qty)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 text-choc" aria-live="polite">
          {qs.kind === "loading" && <p className="text-choc/70">Calculating totals…</p>}
          {qs.kind === "error" && <p className="font-semibold text-red">{qs.reason}</p>}
          {qs.kind === "ok" && (
            <dl className="grid gap-1.5">
              <div className="flex justify-between"><dt>Cakes ({qs.quote.cakes})</dt><dd className="tabular-nums">{peso(qs.quote.subtotalCents)}</dd></div>
              <div className="flex justify-between"><dt>Greetings</dt><dd className="tabular-nums">{peso(qs.quote.greetingCents)}</dd></div>
              <div className="mt-2 flex justify-between border-t border-choc/15 pt-3 text-[1.25rem] font-bold"><dt>Total at pickup (demo)</dt><dd className="tabular-nums">{peso(qs.quote.totalCents)}</dd></div>
            </dl>
          )}
          <p className="mt-2 text-[0.8125rem] text-choc/60">Totals are calculated by the server from current prices.</p>
        </div>
      </section>

      <form onSubmit={placeOrder} noValidate aria-labelledby="pickup-title" className="grid content-start gap-6 md:col-span-5 md:col-start-8">
        <h2 id="pickup-title" className="display h-md text-choc">Pickup details</h2>
        <OrderDisclosure />
        <AvailabilityChecker branches={branches} minDate={minDate} maxDate={maxDate} onChange={setPickup} />
        {tooMany && <p className="font-semibold text-red">This pickup window has room for {pickup.remaining} more cake(s). Choose another time or reduce the order.</p>}
        <label className="field">
          <span className="text-choc">Name for pickup</span>
          <input className="input" autoComplete="name" required value={form.name} aria-invalid={submit.field === "name"} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label className="field">
          <span className="text-choc">Mobile number</span>
          <input className="input" type="tel" autoComplete="tel" inputMode="tel" required placeholder="0917 123 4567" value={form.phone} aria-invalid={submit.field === "phone"} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        <label className="field">
          <span className="text-choc">Email (optional)</span>
          <input className="input" type="email" autoComplete="email" value={form.email} aria-invalid={submit.field === "email"} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="field">
          <span className="text-choc">Notes for the branch (optional)</span>
          <textarea className="input min-h-24" maxLength={300} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </label>
        {submit.error && <p role="alert" className="rounded-lg bg-red/10 px-4 py-3 font-semibold text-red">{submit.error}</p>}
        <button type="submit" className="btn btn-red w-full" disabled={submit.busy || qs.kind !== "ok" || tooMany}>
          {submit.busy ? "Saving demo order…" : "Place demo order"}
        </button>
        <p className="text-[0.8125rem] text-choc/65">No payment is collected and nothing is sent to Mer-Nel’s.</p>
      </form>
    </div>
  );
}
