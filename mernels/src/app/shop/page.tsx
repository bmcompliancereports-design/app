import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { OrderDisclosure } from "@/components/Disclosure";
import { listCategories, listProducts } from "@/lib/store";
import { OCCASIONS } from "@/lib/seed";
import { peso } from "@/lib/money";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop" };

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 60);
  const occasion = sp.occasion && OCCASIONS[sp.occasion] ? sp.occasion : "";
  const category = sp.category ?? "";
  const [products, categories] = await Promise.all([listProducts({ q, occasion, category }), listCategories()]);
  const filtered = !!(q || occasion || category);

  return (
    <div className="px-[var(--gutter)] pb-24 pt-12 md:pt-16">
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow text-red">Shop</p>
          <h1 className="display h-lg mt-3 text-choc">Cakes for pickup</h1>
        </div>
        <OrderDisclosure className="md:col-span-4 md:col-start-9" />
      </div>

      <form method="get" role="search" className="mt-10 grid gap-3 border-y border-choc/15 py-5 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
        <label className="field">
          <span className="text-choc">Search</span>
          <input className="input" type="search" name="q" defaultValue={q} placeholder="Chocolate, heart, graduation…" />
        </label>
        <label className="field">
          <span className="text-choc">Occasion</span>
          <select className="input" name="occasion" defaultValue={occasion}>
            <option value="">Any occasion</option>
            {Object.entries(OCCASIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="text-choc">Type</span>
          <select className="input" name="category" defaultValue={category}>
            <option value="">All cakes</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <div className="flex gap-2">
          <button className="btn btn-red" type="submit">Apply</button>
          {filtered && <Link href="/shop" className="btn btn-line text-choc">Clear</Link>}
        </div>
      </form>

      <p className="mt-6 text-[0.9375rem] text-choc/70" aria-live="polite">
        {products.length} cake{products.length === 1 ? "" : "s"}{filtered ? " match your filters" : ""}
      </p>

      {products.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-choc/30 p-10 text-center">
          <p className="display text-[1.75rem] text-choc">No cakes match those filters.</p>
          <p className="mt-2 text-choc/70">Try another occasion, or clear the search.</p>
          <Link href="/shop" className="btn btn-red mt-6">Show all cakes</Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <Link href={`/shop/${p.id}`} className="group block">
                <div className="relative aspect-square overflow-hidden">
                  <div className="absolute inset-0 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]">
                    <Photo id={p.asset_id} sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw" />
                  </div>
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h2 className="display text-[1.5rem] text-choc group-hover:underline group-hover:underline-offset-4">{p.name}</h2>
                  <p className="shrink-0 text-choc/80">from {peso(Math.min(...p.variants.map((v) => v.price_cents)))}</p>
                </div>
                <p className="mt-1 text-[0.875rem] text-choc/65">
                  {p.category} · {p.occasions.map((o) => OCCASIONS[o] ?? o).join(", ")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
