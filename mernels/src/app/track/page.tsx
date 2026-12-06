import Link from "next/link";
import type { Metadata } from "next";
import { getInquiry, getOrder, STATUS_LABEL, STATUSES, type Status } from "@/lib/store";
import { peso } from "@/lib/money";
import { OCCASIONS } from "@/lib/seed";
import { IcingFlower } from "@/components/motifs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Track an order" };

const FLOW: Status[] = ["received", "confirmed", "baking", "ready", "picked_up"];

export default async function Track({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const ref = (sp.ref ?? "").trim().toUpperCase().slice(0, 30);
  const isNew = sp.new === "1";
  const order = ref && !ref.startsWith("DEMO-INQ") ? await getOrder(ref) : null;
  const inquiry = ref.startsWith("DEMO-INQ") ? await getInquiry(ref) : null;

  return (
    <div className="px-[var(--gutter)] pb-24 pt-12 md:pt-16">
      <div className="max-w-3xl">
        <p className="eyebrow text-red">Track</p>
        <h1 className="display h-lg mt-3 text-choc">{isNew && order ? "Demo order saved." : "Track an order or inquiry"}</h1>
        <form method="get" className="mt-8 flex flex-wrap items-end gap-3">
          <label className="field min-w-[16rem] flex-1">
            <span className="text-choc">Reference</span>
            <input className="input uppercase" name="ref" defaultValue={ref} placeholder="DEMO-XXXXXX" required />
          </label>
          <button className="btn btn-red" type="submit">Look up</button>
        </form>
      </div>

      {ref && !order && !inquiry && (
        <p role="alert" className="mt-8 max-w-3xl rounded-lg bg-red/10 px-4 py-3 font-semibold text-red">
          No demo order or inquiry has the reference {ref}. Check the spelling, including the DEMO- prefix.
        </p>
      )}

      {inquiry && (
        <section className="mt-10 max-w-3xl rounded-xl border border-choc/15 bg-white/50 p-6 text-choc">
          <h2 className="display text-[1.75rem]">Inquiry {inquiry.ref}</h2>
          <p className="mt-2">Status: <strong>{inquiry.status === "new" ? "Received" : inquiry.status === "replied" ? "Replied" : "Closed"}</strong> · sent {inquiry.created_at}</p>
          {inquiry.reply_note && <p className="mt-3 rounded bg-cream-deep p-3">{inquiry.reply_note}</p>}
          <p className="mt-4 text-[0.875rem] text-choc/75">Demonstration inquiry. It was not sent to Mer-Nel’s.</p>
        </section>
      )}

      {order && (
        <section className="mt-10 grid gap-10 md:grid-cols-12" aria-label={`Order ${order.ref}`}>
          <div className="md:col-span-5">
            <p className="text-choc/75">Reference</p>
            <p className="display text-[2.25rem] tracking-wide text-red">{order.ref}</p>
            <p className="mt-4 text-choc">
              Pickup at <strong>{order.branch_name}</strong> on <strong>{order.pickup_date}</strong> at <strong>{order.pickup_slot}</strong>, under the name {order.customer_name}.
            </p>
            <p className="mt-4 rounded-lg bg-cream-deep px-4 py-3 text-[0.875rem] text-choc">
              Demonstration order. It was saved to the concept’s demo database, was not charged, and was not sent to Mer-Nel’s. Status changes come from the demo owner dashboard.
            </p>
            {order.status === "cancelled" ? (
              <p className="mt-8 font-bold text-red">This order was cancelled.</p>
            ) : (
              <ol className="mt-8 grid gap-4">
                {FLOW.map((s) => {
                  const idx = FLOW.indexOf(order.status);
                  const done = FLOW.indexOf(s) <= idx;
                  const ev = order.events.filter((e) => e.status === s).at(-1);
                  return (
                    <li key={s} className={`flex items-center gap-3 ${done ? "text-choc" : "text-choc/40"}`} aria-current={s === order.status ? "step" : undefined}>
                      <IcingFlower className={`h-7 w-7 ${done ? "text-red" : ""}`} />
                      <span className="font-semibold">{STATUS_LABEL[s]}</span>
                      {ev && <span className="ml-auto text-[0.8125rem] text-choc/75">{ev.at}</span>}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <h2 className="display text-[1.75rem] text-choc">Items</h2>
            <ul className="mt-4 divide-y divide-choc/15 border-y border-choc/15">
              {order.items.map((i, n) => (
                <li key={n} className="flex justify-between gap-4 py-4 text-choc">
                  <div>
                    <p className="font-bold">{i.qty} × {i.product_name}</p>
                    <p className="text-[0.875rem] text-choc/70">{i.variant_label}{i.occasion ? ` · ${OCCASIONS[i.occasion] ?? i.occasion}` : ""}</p>
                    {i.greeting && <p className="text-[0.875rem] italic">“{i.greeting}”</p>}
                  </div>
                  <p className="tabular-nums">{peso(i.unit_cents * i.qty)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-4 grid gap-1 text-choc">
              <div className="flex justify-between"><dt>Cakes</dt><dd className="tabular-nums">{peso(order.subtotal_cents)}</dd></div>
              <div className="flex justify-between"><dt>Greetings</dt><dd className="tabular-nums">{peso(order.greeting_cents)}</dd></div>
              <div className="flex justify-between border-t border-choc/15 pt-2 text-[1.125rem] font-bold"><dt>Total at pickup (demo)</dt><dd className="tabular-nums">{peso(order.total_cents)}</dd></div>
            </dl>
            <Link href="/shop" className="btn btn-line mt-8 text-choc">Back to the shop</Link>
          </div>
        </section>
      )}
      <p className="sr-only">Known statuses: {STATUSES.join(", ")}</p>
    </div>
  );
}
