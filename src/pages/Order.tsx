import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CAKE_RENDER_NOTE } from "../assets/cakes";
import { CakeImg } from "../components/Cake";
import { Concept } from "../components/ui";
import { api, availability, cartTotal, lineTotal, money, setPickup, setQty, todayISO, useStore, type Order } from "../lib/store";

export default function OrderPage() {
  const s = useStore((x) => x);
  const total = cartTotal(s);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState<Order | null>(null);
  const loc = useLocation();
  useEffect(() => {
    setDone(null);
    setErrors([]);
  }, [loc.key]);
  const a = availability(s, s.pickup.branchId, s.pickup.date);
  const branch = s.branches.find((b) => b.id === s.pickup.branchId);
  const first = s.cart[0] ? s.products.find((p) => p.id === s.cart[0].productId) : s.products[0];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors([]);
    const res = await api.placeOrder({
      lines: s.cart.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty, occasion: l.occasion, greeting: l.greeting })),
      branchId: s.pickup.branchId,
      pickupDate: s.pickup.date,
      pickupTime: s.pickup.time,
      name,
      contact,
    });
    setBusy(false);
    if (res.ok) setDone(res.data);
    else setErrors(res.errors);
  }

  if (done) {
    const b = s.branches.find((x) => x.id === done.branchId);
    return (
      <main className="px-5 pb-24 pt-[130px] md:px-[4vw]">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow text-heritage">Demonstration order recorded</p>
          <h1 className="mt-2 text-[clamp(2.4rem,4vw,4rem)] font-medium">Reference {done.ref}</h1>
          <p className="mt-4 border-l-4 border-heritage bg-cream-deep p-4">
            This is a demonstration. It was saved in this browser only. Mer-Nel's did not receive it, nothing was charged, and no cake has been reserved.
          </p>
          <dl className="mt-8 grid gap-4 border-y-2 border-choc py-6 sm:grid-cols-2">
            <div><dt className="eyebrow text-heritage">Pickup</dt><dd>{b?.name}, {done.pickupDate} at {done.pickupTime}</dd></div>
            <div><dt className="eyebrow text-heritage">Name</dt><dd>{done.name}</dd></div>
            <div><dt className="eyebrow text-heritage">Status</dt><dd className="capitalize">{done.status}</dd></div>
            <div><dt className="eyebrow text-heritage">Total, demo price</dt><dd className="font-display text-2xl">{money(done.total)}</dd></div>
          </dl>
          <ul className="mt-6 space-y-2">
            {done.lines.map((l, i) => <li key={i}>{l.qty} × {l.name}, {l.variant}{l.greeting && ` · greeting: "${l.greeting}"`}</li>)}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/track" className="btn btn-red">Track this order</Link>
            <Link to="/shop" className="btn btn-ghost">Keep browsing</Link>
          </div>
        </div>
      </main>
    );
  }

  if (s.cart.length === 0) {
    return (
      <main className="px-5 pb-24 pt-[140px] md:px-[4vw]">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-[clamp(2.4rem,4vw,4rem)] font-medium">Your order is empty.</h1>
          <p className="mx-auto mt-4">Choose a cake to start a demonstration pickup order.</p>
          <div className="mt-8 flex justify-center gap-3"><Link to="/shop" className="btn btn-red">Browse the shop</Link><Link to="/#celebrate" className="btn btn-ghost">Use the builder</Link></div>
        </div>
      </main>
    );
  }

  return (
    <main className="px-5 pb-24 pt-[112px] md:px-[4vw]">
      <div className="mx-auto max-w-[1500px]">
        <p className="eyebrow text-heritage">Pickup order</p>
        <h1 className="mt-2 text-[clamp(2.4rem,4.4vw,4.5rem)] font-medium">Review and set pickup</h1>
        <Concept className="mt-3 max-w-[65ch] border-l-4 border-heritage bg-cream-deep p-3" />
        <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <div className="md:sticky md:top-[112px]">
              <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-cream-deep">
                <CakeImg id={first?.id ?? "heart-choco-delight"} eager className="h-full w-full object-contain p-6" />
              </div>
              <p className="mono mt-3 text-[0.62rem] text-choc/65">{CAKE_RENDER_NOTE}</p>
            </div>
          </div>
          <form className="space-y-8 md:col-span-7" onSubmit={submit} noValidate>
            <section aria-label="Items">
              <h2 className="h-sub mb-4">Your cakes</h2>
              <ul className="divide-y-2 divide-choc/20 border-y-2 border-choc">
                {s.cart.map((l) => {
                  const p = s.products.find((x) => x.id === l.productId);
                  const v = p?.variants.find((x) => x.id === l.variantId);
                  return (
                    <li key={l.lineId} className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div className="min-w-0">
                        <p className="font-bold">{p?.name ?? "Removed item"}</p>
                        <p className="text-sm opacity-80">{v?.label} · {l.occasion}</p>
                        {l.greeting && <p className="text-sm italic">Greeting preview: "{l.greeting}"</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" className="btn !min-h-[44px] !w-11 !px-0" aria-label={`Decrease ${p?.name}`} onClick={() => setQty(l.lineId, l.qty - 1)}>−</button>
                        <span className="w-6 text-center" aria-live="polite">{l.qty}</span>
                        <button type="button" className="btn !min-h-[44px] !w-11 !px-0" aria-label={`Increase ${p?.name}`} onClick={() => setQty(l.lineId, l.qty + 1)}>+</button>
                        <span className="w-24 text-right font-display text-lg">{money(lineTotal(s.products, l))}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-right">Total, demo price <span className="ml-3 font-display text-4xl">{money(total)}</span></p>
            </section>

            <section aria-label="Pickup" className="space-y-4">
              <h2 className="h-sub">Pickup</h2>
              <div>
                <label className="label" htmlFor="o-branch">Branch</label>
                <select id="o-branch" className="field" value={s.pickup.branchId} onChange={(e) => setPickup({ branchId: e.target.value })}>
                  {s.branches.map((b) => <option key={b.id} value={b.id} disabled={!b.active}>{b.name}{!b.active ? " (unavailable)" : ""}</option>)}
                </select>
                <p className="mt-1 text-sm opacity-75">{branch?.address}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="o-date">Date</label>
                  <input id="o-date" type="date" className="field" min={todayISO(1)} max={todayISO(45)} value={s.pickup.date} onChange={(e) => setPickup({ date: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="o-time">Time</label>
                  <select id="o-time" className="field" value={s.pickup.time} onChange={(e) => setPickup({ time: e.target.value })}>
                    {a.slots.map((sl) => <option key={sl.time} value={sl.time} disabled={sl.left < 1}>{sl.time}{sl.left < 1 ? " (full)" : ` (${sl.left} left)`}</option>)}
                  </select>
                </div>
              </div>
              <p className="text-sm opacity-75">{a.dayLeft} demo pickups left for this day. Capacity reflects demo orders in this browser only.</p>
            </section>

            <section aria-label="Contact" className="space-y-4">
              <h2 className="h-sub">Who is picking up</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label" htmlFor="o-name">Name</label><input id="o-name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div><label className="label" htmlFor="o-contact">Mobile number</label><input id="o-contact" className="field" inputMode="tel" autoComplete="tel" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="09xx xxx xxxx" /></div>
              </div>
            </section>

            {errors.length > 0 && (
              <div role="alert" className="border-l-4 border-heritage bg-cream-deep p-4">
                <p className="font-bold text-heritage">Please fix the following</p>
                <ul className="mt-1 list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
              </div>
            )}
            <button className="btn btn-red w-full md:w-auto" disabled={busy}>{busy ? "Checking availability..." : "Place demonstration order"}</button>
            <p className="text-sm opacity-75">No payment is collected. Pay-at-pickup terms, if any, would be set by Mer-Nel's.</p>
          </form>
        </div>
      </div>
    </main>
  );
}
