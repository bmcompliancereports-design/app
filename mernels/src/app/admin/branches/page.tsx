import { listBranches } from "@/lib/store";
import { PICKUP_SLOTS } from "@/lib/seed";
import { ActionForm } from "../ui";
import { saveBranch } from "../actions";

export default async function Branches() {
  const branches = await listBranches();
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="display text-[2rem] text-choc">Branches and capacity</h1>
        <p className="mt-1 text-[0.875rem] text-choc/70">Capacity is the number of cakes each pickup window can take ({PICKUP_SLOTS.join(", ")}). The shop checks it on the server for every order.</p>
      </div>
      {branches.map((b) => (
        <section key={b.id} className="rounded-lg border border-choc/15 bg-white p-5">
          <h2 className="mb-3 text-[1.125rem] font-bold">{b.name} <span className="font-normal text-choc/75">· {b.town}</span></h2>
          <ActionForm resetKey={JSON.stringify(b)} action={saveBranch} className="grid gap-4">
            <input type="hidden" name="id" value={b.id} />
            <div className="grid gap-3 md:grid-cols-4">
              <label className="flex items-center gap-2 text-[0.875rem]"><input type="checkbox" name="is_open" defaultChecked={b.is_open} />Taking pickup orders</label>
              <label className="field"><span>Cakes per pickup window</span><input name="slot_capacity" type="number" min="0" max="200" className="input" defaultValue={b.slot_capacity} /></label>
              <label className="field md:col-span-2"><span>Closed dates (YYYY-MM-DD, comma separated)</span><input name="closed_dates" className="input" defaultValue={b.closed_dates.join(", ")} placeholder="2026-12-25, 2027-01-01" /></label>
              <label className="field md:col-span-2"><span>Capacity note (internal)</span><input name="capacity_note" className="input" defaultValue={b.capacity_note} /></label>
              <label className="field md:col-span-2"><span>Address note</span><input name="address_note" className="input" defaultValue={b.address_note} /></label>
            </div>
          </ActionForm>
        </section>
      ))}
    </div>
  );
}
