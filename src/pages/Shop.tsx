import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CAKE_RENDER_NOTE } from "../assets/cakes";
import { CakeImg } from "../components/Cake";
import { Concept } from "../components/ui";
import { navigateWithViewTransition } from "../lib/routeMotion";
import { OCCASIONS, money, useStore } from "../lib/store";

export default function Shop() {
  const navigate = useNavigate();
  const products = useStore((s) => s.products);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [occ, setOcc] = useState("All");
  const [max, setMax] = useState(0);
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const list = useMemo(() => {
    let l = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.blurb.toLowerCase().includes(q.toLowerCase()));
    if (occ !== "All") l = l.filter((p) => p.occasions.includes(occ));
    if (max > 0) l = l.filter((p) => p.variants.length > 0 && Math.min(...p.variants.map((v) => v.price)) <= max);
    if (sort === "low") l = [...l].sort((a, b) => (a.variants.length ? Math.min(...a.variants.map((v) => v.price)) : Infinity) - (b.variants.length ? Math.min(...b.variants.map((v) => v.price)) : Infinity));
    if (sort === "high") l = [...l].sort((a, b) => (b.variants.length ? Math.min(...b.variants.map((v) => v.price)) : Infinity) - (a.variants.length ? Math.min(...a.variants.map((v) => v.price)) : Infinity));
    return l;
  }, [products, q, occ, max, sort]);

  return (
    <main className="px-[var(--gutter)] pb-24 pt-[124px]">
      <div className="mx-auto max-w-[1500px]">
        <p className="eyebrow text-heritage">Shop · 21 designs</p>
        <h1 className="h-section mt-3">Cakes for pickup</h1>
        <p className="mt-5 text-[1.02rem]">Names and sizes follow the supplied Mer-Nel’s menu references. A price is shown only where that menu shows one; for the other cakes, ask to confirm current options. {CAKE_RENDER_NOTE}</p>
        <Concept className="mt-3 max-w-[65ch] border-l-4 border-heritage pl-3" />

        <form className="mt-10 grid gap-4 border-y-2 border-choc py-6 md:grid-cols-12" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="md:col-span-4">
            <label className="label" htmlFor="q">Search</label>
            <input id="q" className="field" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chocolate, heart, loaf" />
          </div>
          <div className="md:col-span-3">
            <label className="label" htmlFor="occ">Occasion</label>
            <select id="occ" className="field" value={occ} onChange={(e) => setOcc(e.target.value)}>
              <option>All</option>
              {OCCASIONS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="label" htmlFor="max">Starting price</label>
            <select id="max" className="field" value={max} onChange={(e) => setMax(Number(e.target.value))}>
              <option value={0}>Any</option>
              <option value={500}>Up to ₱500</option>
              <option value={1000}>Up to ₱1,000</option>
              <option value={1500}>Up to ₱1,500</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="label" htmlFor="sort">Sort</label>
            <select id="sort" className="field" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Featured</option>
              <option value="low">Price, low to high</option>
              <option value="high">Price, high to low</option>
            </select>
          </div>
        </form>

        <div className="mt-8" aria-live="polite">
          {loading ? (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading cakes">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="animate-pulse">
                  <div className="aspect-[4/5] bg-cream-deep" />
                  <div className="mt-3 h-5 w-3/4 bg-cream-deep" />
                  <div className="mt-2 h-4 w-1/3 bg-cream-deep" />
                </li>
              ))}
            </ul>
          ) : list.length === 0 ? (
            <div className="border border-dashed border-choc/50 p-10 text-center">
              <p className="font-display text-2xl">No cakes match those filters.</p>
              <button className="btn btn-red mt-5" onClick={() => { setQ(""); setOcc("All"); setMax(0); }}>Clear filters</button>
            </div>
          ) : (
            <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((p) => {
                return (
                  <li key={p.id}>
                    <Link
                      to={`/product/${p.id}`}
                      className="group block"
                      onClick={(event) => {
                        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                        event.preventDefault();
                        navigateWithViewTransition(() => navigate(`/product/${p.id}`));
                      }}
                    >
                      <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-cream-deep">
                        <CakeImg id={p.id} size="small" className="h-full w-full object-contain p-5 transition-transform duration-500 [transition-timing-function:var(--ease-settle)] group-hover:scale-[1.04]" style={{ viewTransitionName: `cake-${p.id}` }} />
                      </div>
                      <h2 className="mt-3 text-xl font-medium leading-tight group-hover:underline">{p.name}</h2>
                    </Link>
                    <p className="mt-1 text-sm opacity-80">{p.occasions.join(", ")}</p>
                    {p.variants.length ? <p className="mt-1 font-display text-lg">From {money(Math.min(...p.variants.map((v) => v.price)))} <span className="font-body text-[11px] font-semibold uppercase tracking-wider opacity-75">menu price</span></p> : <p className="mt-1 text-xs font-bold uppercase tracking-wider text-heritage">Ask for current sizes &amp; price</p>}
                    {!p.available && <p className="text-sm font-bold text-heritage">Not available</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
