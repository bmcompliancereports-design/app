"use client";
import Link from "next/link";
import { useState } from "react";

export function InquiryForm({ branches }: { branches: { id: string; name: string }[] }) {
  const [f, setF] = useState({ name: "", contact: "", branchId: "", topic: "custom-cake", message: "" });
  const [st, setSt] = useState<{ busy?: boolean; error?: string; field?: string; ref?: string }>({});
  async function send(e: React.FormEvent) {
    e.preventDefault();
    setSt({ busy: true });
    try {
      const r = await fetch("/api/inquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
      const d = await r.json();
      setSt(d.ok ? { ref: d.ref } : { error: d.reason, field: d.field });
    } catch {
      setSt({ error: "The inquiry could not be sent. Try again." });
    }
  }
  if (st.ref)
    return (
      <div role="status" className="rounded-xl border border-choc/15 bg-white/50 p-6 text-choc">
        <p className="display text-[1.75rem]">Demo inquiry saved.</p>
        <p className="mt-2">Reference <strong className="text-red">{st.ref}</strong>. It is stored in the demo inbox and was not sent to Mer-Nel’s.</p>
        <Link className="btn btn-line mt-6" href={`/track?ref=${st.ref}`}>Check its status</Link>
      </div>
    );
  return (
    <form onSubmit={send} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field"><span className="text-choc">Name</span>
          <input className="input" value={f.name} aria-invalid={st.field === "name"} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="field"><span className="text-choc">Phone or email</span>
          <input className="input" value={f.contact} aria-invalid={st.field === "contact"} onChange={(e) => setF({ ...f, contact: e.target.value })} /></label>
        <label className="field"><span className="text-choc">Topic</span>
          <select className="input" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>
            <option value="custom-cake">Custom or decorated cake</option>
            <option value="bulk-order">Large or bulk order</option>
            <option value="existing-order">An existing demo order</option>
            <option value="other">Something else</option>
          </select></label>
        <label className="field"><span className="text-choc">Branch (optional)</span>
          <select className="input" value={f.branchId} onChange={(e) => setF({ ...f, branchId: e.target.value })}>
            <option value="">No preference</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select></label>
      </div>
      <label className="field"><span className="text-choc">Message</span>
        <textarea className="input min-h-36" maxLength={1200} value={f.message} aria-invalid={st.field === "message"} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
      {st.error && <p role="alert" className="rounded-lg bg-red/10 px-4 py-3 font-semibold text-red">{st.error}</p>}
      <button className="btn btn-red justify-self-start" disabled={st.busy}>{st.busy ? "Sending…" : "Send demo inquiry"}</button>
    </form>
  );
}
