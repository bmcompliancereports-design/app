import Link from "next/link";
import { listBranches, listOrders, manilaToday, STATUS_LABEL, STATUSES } from "@/lib/store";
import { peso } from "@/lib/money";
import { ActionForm } from "./ui";
import { updateOrderStatus } from "./actions";

export default async function Orders({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const [orders, branches] = await Promise.all([listOrders({ status: sp.status, branch: sp.branch, date: sp.date }), listBranches()]);
  const today = manilaToday();
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[2rem] text-choc">Orders</h1>
        <form method="get" className="flex flex-wrap items-end gap-2 text-[0.875rem]">
          <label className="field"><span>Status</span>
            <select name="status" defaultValue={sp.status ?? ""} className="input !min-h-10 !py-1.5">
              <option value="">All</option>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select></label>
          <label className="field"><span>Branch</span>
            <select name="branch" defaultValue={sp.branch ?? ""} className="input !min-h-10 !py-1.5">
              <option value="">All</option>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select></label>
          <label className="field"><span>Pickup date</span>
            <input type="date" name="date" defaultValue={sp.date ?? ""} className="input !min-h-10 !py-1.5" /></label>
          <button className="rounded-md bg-choc px-3.5 py-2.5 font-bold text-cream">Filter</button>
          <Link href={`/admin?date=${today}`} className="rounded-md px-3 py-2.5 font-semibold text-choc underline">Today</Link>
          <Link href="/admin" className="rounded-md px-3 py-2.5 font-semibold text-choc underline">Reset</Link>
        </form>
      </div>
      {orders.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-choc/30 p-8 text-center text-choc/70">
          No demo orders match. Orders placed through the concept shop appear here.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-choc/15 bg-white">
          <table className="w-full min-w-[900px] text-left text-[0.875rem]">
            <thead className="bg-cream-deep text-choc">
              <tr>
                <th className="px-3 py-2">Reference</th><th className="px-3">Pickup</th><th className="px-3">Branch</th><th className="px-3">Customer</th>
                <th className="px-3 text-right">Cakes</th><th className="px-3 text-right">Total</th><th className="px-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.ref} className="border-t border-choc/10 align-top">
                  <td className="px-3 py-2.5 font-mono"><Link className="underline" href={`/track?ref=${o.ref}`}>{o.ref}</Link><div className="text-[0.75rem] text-choc/75">{o.created_at}</div></td>
                  <td className="px-3 py-2.5 tabular-nums">{o.pickup_date} {o.pickup_slot}</td>
                  <td className="px-3 py-2.5">{o.branch_name}</td>
                  <td className="px-3 py-2.5">{o.customer_name}<div className="text-[0.75rem] text-choc/75">{o.phone}</div>{o.notes && <div className="mt-1 max-w-[24ch] text-[0.75rem] italic">{o.notes}</div>}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{o.cakes}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{peso(o.total_cents)}</td>
                  <td className="px-3 py-2.5">
                    <ActionForm resetKey={`${o.ref}-${o.status}`} action={updateOrderStatus} className="flex flex-wrap items-center gap-2" submit="Update">
                      <input type="hidden" name="ref" value={o.ref} />
                      <label className="sr-only" htmlFor={`st-${o.ref}`}>Status for {o.ref}</label>
                      <select id={`st-${o.ref}`} name="status" defaultValue={o.status} className="input !min-h-9 !w-auto !py-1">
                        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                    </ActionForm>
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
