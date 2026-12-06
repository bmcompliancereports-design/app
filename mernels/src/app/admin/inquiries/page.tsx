import Link from "next/link";
import { listInquiries } from "@/lib/store";
import { ActionForm } from "../ui";
import { updateInquiry } from "../actions";

const TOPIC: Record<string, string> = { "custom-cake": "Custom cake", "bulk-order": "Bulk order", "existing-order": "Existing order", other: "Other" };

export default async function Inquiries({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const status = ["new", "replied", "closed"].includes(sp.status ?? "") ? sp.status : undefined;
  const items = await listInquiries(status);
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="display text-[2rem] text-choc">Inquiry inbox</h1>
        {["", "new", "replied", "closed"].map((s) => (
          <Link key={s} href={s ? `/admin/inquiries?status=${s}` : "/admin/inquiries"} className={`rounded-md px-3 py-1.5 text-[0.875rem] font-semibold ${(status ?? "") === s ? "bg-choc text-cream" : "text-choc underline"}`}>
            {s ? s[0].toUpperCase() + s.slice(1) : "All"}
          </Link>
        ))}
      </div>
      {items.length === 0 && <p className="rounded-lg border border-dashed border-choc/30 p-8 text-center text-choc/70">No inquiries here yet.</p>}
      {items.map((i) => (
        <article key={i.ref} className="grid gap-4 rounded-lg border border-choc/15 bg-white p-5 lg:grid-cols-[1fr_360px]">
          <div>
            <p className="text-[0.8125rem] text-choc/75"><span className="font-mono">{i.ref}</span> · {i.created_at} · {TOPIC[i.topic] ?? i.topic}{i.branch_id ? ` · ${i.branch_id}` : ""}</p>
            <p className="mt-1 font-bold">{i.name} <span className="font-normal text-choc/70">· {i.contact}</span></p>
            <p className="mt-2 whitespace-pre-wrap text-[0.9375rem]">{i.message}</p>
          </div>
          <ActionForm resetKey={`${i.status}-${i.reply_note}`} action={updateInquiry} className="grid gap-2">
            <input type="hidden" name="ref" value={i.ref} />
            <label className="field"><span>Status</span>
              <select name="status" defaultValue={i.status} className="input !min-h-9 !py-1">
                <option value="new">New</option><option value="replied">Replied</option><option value="closed">Closed</option>
              </select></label>
            <label className="field"><span>Reply note (shown on tracking page)</span><textarea name="reply_note" className="input" defaultValue={i.reply_note} maxLength={600} /></label>
          </ActionForm>
        </article>
      ))}
    </div>
  );
}
