import type { Metadata } from "next";
import { assets, isRenderable } from "@/content/assets";
import { facts } from "@/content/facts";
import { dbMode } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About this concept" };

const MODE = {
  neon: "Shared PostgreSQL (Neon). Demo orders persist and are visible to the demo dashboard.",
  "pglite-file": "Local PostgreSQL (PGlite) on the machine running the site. Data stays on that machine.",
  "pglite-memory": "Temporary in-memory PostgreSQL (PGlite). Demo data resets when the server restarts. No shared database is configured.",
} as const;

export default function About() {
  return (
    <div className="px-[var(--gutter)] pb-24 pt-12 md:pt-16">
      <div className="max-w-3xl">
        <p className="eyebrow text-red">About this concept</p>
        <h1 className="display h-lg mt-3 text-choc">An independent redesign, not the official site.</h1>
        <div className="mt-6 grid gap-4 text-choc/85">
          <p>This is a portfolio concept by G. Studio. It is not affiliated with, commissioned by or endorsed by Mer-Nel&rsquo;s Cake House.</p>
          <p>Ordering is a working demonstration. Orders and inquiries are saved to a demo database. Nothing is charged and nothing reaches Mer-Nel&rsquo;s. Product sizes and prices are placeholders.</p>
          <p><strong>Database:</strong> {MODE[dbMode()]}</p>
        </div>
      </div>

      <section className="mt-16" aria-labelledby="assets-h">
        <h2 id="assets-h" className="display h-md text-choc">Photography status</h2>
        <p className="mt-2 max-w-3xl text-choc/75">
          Only photographs with permission or a verified open licence are shown. Every other position displays a labelled frame naming the photograph it needs.
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[0.875rem] text-choc">
            <thead className="border-b-2 border-choc/20"><tr><th className="py-2 pr-4">Asset</th><th className="pr-4">Subject</th><th className="pr-4">Critical</th><th>Status</th></tr></thead>
            <tbody>
              {assets.map((a) => (
                <tr key={a.id} className="border-b border-choc/10 align-top">
                  <td className="py-2 pr-4 font-mono">{a.id}</td>
                  <td className="py-2 pr-4">{a.subject}</td>
                  <td className="py-2 pr-4">{a.critical ? "Yes" : "No"}</td>
                  <td className="py-2">{isRenderable(a) ? `Authorized${a.credit ? ` · ${a.credit}` : ""}` : `Missing (${a.rights})`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="facts-h">
        <h2 id="facts-h" className="display h-md text-choc">Fact register</h2>
        <ul className="mt-6 grid gap-5">
          {facts.map((f) => (
            <li key={f.id} className="max-w-3xl border-l-2 border-red/60 pl-4 text-choc">
              <p>{f.statement}</p>
              <p className="mt-1 text-[0.8125rem] text-choc/75">
                Status: {f.status === "brief" ? "from the cited sources, re-check pending" : f.status}
                {f.note ? ` · ${f.note}` : ""}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 max-w-3xl text-[0.875rem] text-choc/75" aria-labelledby="credits-h">
        <h2 id="credits-h" className="eyebrow text-choc">Type</h2>
        <p className="mt-2">Fraunces and Manrope, both under the SIL Open Font License, self-hosted.</p>
      </section>
    </div>
  );
}
