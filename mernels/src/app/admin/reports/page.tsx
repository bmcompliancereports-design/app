import { report, STATUS_LABEL } from "@/lib/store";
import { peso } from "@/lib/money";

function Table({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <section className="rounded-lg border border-choc/15 bg-white p-5">
      <h2 className="mb-3 font-bold">{title}</h2>
      {rows.length === 0 ? <p className="text-[0.875rem] text-choc/75">No data yet.</p> : (
        <table className="w-full text-left text-[0.875rem]">
          <thead className="text-choc/70"><tr>{head.map((h, i) => <th key={h} className={`pb-2 ${i > 0 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-choc/10">{r.map((c, j) => <td key={j} className={`py-1.5 ${j > 0 ? "text-right tabular-nums" : ""}`}>{c}</td>)}</tr>)}</tbody>
        </table>
      )}
    </section>
  );
}

export default async function Reports() {
  const r = await report();
  const active = r.byStatus.filter((s) => s.status !== "cancelled");
  const totalOrders = active.reduce((a, s) => a + s.n, 0);
  const totalValue = active.reduce((a, s) => a + s.total, 0);
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="display text-[2rem] text-choc">Reports</h1>
        <p className="text-[0.875rem] text-choc/70">Calculated live from demonstration orders. Not Mer-Nel&rsquo;s sales.</p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-choc/15 bg-white p-5"><dt className="text-[0.8125rem] text-choc/70">Demo orders (not cancelled)</dt><dd className="display text-[2.25rem] tabular-nums">{totalOrders}</dd></div>
        <div className="rounded-lg border border-choc/15 bg-white p-5"><dt className="text-[0.8125rem] text-choc/70">Demo order value</dt><dd className="display text-[2.25rem] tabular-nums">{peso(totalValue)}</dd></div>
        <div className="rounded-lg border border-choc/15 bg-white p-5"><dt className="text-[0.8125rem] text-choc/70">Open inquiries</dt><dd className="display text-[2.25rem] tabular-nums">{r.inquiries.find((i) => i.status === "new")?.n ?? 0}</dd></div>
      </dl>
      <div className="grid gap-6 lg:grid-cols-2">
        <Table title="By status" head={["Status", "Orders", "Value"]} rows={r.byStatus.map((s) => [STATUS_LABEL[s.status] ?? s.status, s.n, peso(s.total)])} />
        <Table title="By branch" head={["Branch", "Orders", "Value (excl. cancelled)"]} rows={r.byBranch.map((b) => [b.name, b.n, peso(b.total)])} />
        <Table title="Cakes by product" head={["Product", "Cakes"]} rows={r.byProduct.map((p) => [p.product_name, p.cakes])} />
        <Table title="Upcoming pickups" head={["Date", "Cakes"]} rows={r.upcoming.map((u) => [u.d, u.cakes])} />
      </div>
    </div>
  );
}
